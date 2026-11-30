import crypto from 'crypto';
import { Product } from '../models/Product.js';
import { Store } from '../models/Store.js';
import { Order } from '../models/Order.js';
import { ApiError } from '../utils/ApiError.js';
import { getPlatformSettings } from './settings.service.js';

function generateOrderNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `ZYD-${datePart}-${randPart}`;
}

/**
 * Restore reserved inventory back to products (idempotent via order.inventoryRestored flag).
 */
export async function restoreOrderInventory(order) {
  if (order.inventoryRestored) return;

  for (const item of order.items) {
    const product = await Product.findById(item.product);
    if (!product) continue;

    product.quantityAvailable += item.quantity;
    product.quantitySold = Math.max(0, product.quantitySold - item.quantity);
    const notExpired = !product.expiryDate || product.expiryDate > new Date();
    product.isAvailable = product.isActive && product.quantityAvailable > 0 && notExpired;
    await product.save();
  }

  order.inventoryRestored = true;
}

/**
 * Create a new single-merchant order with atomic inventory reservation and rollback safety.
 * Works on both standalone MongoDB and replica sets (no replica set required for atomic $gte updates).
 */
export async function createOrderForCustomer(customer, input) {
  // 1. Idempotency check to prevent duplicate submissions
  if (input.idempotencyKey) {
    const existing = await Order.findOne({
      customer: customer._id,
      idempotencyKey: input.idempotencyKey,
    }).populate('store', 'name city address phone');

    if (existing) {
      return { order: existing, deduplicated: true };
    }
  }

  // Merge duplicate productIds in the request payload
  const mergedMap = new Map();
  for (const item of input.items) {
    const prev = mergedMap.get(item.productId) || 0;
    mergedMap.set(item.productId, prev + item.quantity);
  }
  const requestedItems = Array.from(mergedMap.entries()).map(([productId, quantity]) => ({
    productId,
    quantity,
  }));

  // 2. Load products from DB (never trust frontend prices or storeIds)
  const productIds = requestedItems.map((i) => i.productId);
  const dbProducts = await Product.find({ _id: { $in: productIds } });

  if (dbProducts.length !== requestedItems.length) {
    throw new ApiError(404, 'One or more products were not found');
  }

  const productById = new Map(dbProducts.map((p) => [p._id.toString(), p]));

  // 3. Enforce single-merchant MVP rule
  const storeIds = new Set(dbProducts.map((p) => p.store.toString()));
  if (storeIds.size > 1) {
    throw new ApiError(
      400,
      'Orders can only contain products from a single merchant store at a time.'
    );
  }

  const storeId = [...storeIds][0];
  const store = await Store.findById(storeId);
  if (!store || !store.isApproved || !store.isActive) {
    throw new ApiError(400, 'This store is currently unavailable for orders');
  }

  const now = new Date();
  for (const reqItem of requestedItems) {
    const product = productById.get(reqItem.productId);
    if (!product.isActive) {
      throw new ApiError(400, `Product "${product.name}" is no longer active`);
    }
    if (product.expiryDate && product.expiryDate <= now) {
      throw new ApiError(400, `Product "${product.name}" has expired and cannot be ordered`);
    }
    if (product.quantityAvailable < reqItem.quantity) {
      throw new ApiError(
        409,
        `Insufficient inventory for "${product.name}". Only ${product.quantityAvailable} left.`
      );
    }
  }

  // 4. Atomically reserve inventory for each product; roll back all prior decrements on any race failure
  const reserved = [];
  try {
    for (const reqItem of requestedItems) {
      const updated = await Product.findOneAndUpdate(
        {
          _id: reqItem.productId,
          isActive: true,
          quantityAvailable: { $gte: reqItem.quantity },
          $or: [{ expiryDate: null }, { expiryDate: { $gt: now } }],
        },
        {
          $inc: {
            quantityAvailable: -reqItem.quantity,
            quantitySold: reqItem.quantity,
          },
        },
        { new: true }
      );

      if (!updated) {
        throw new ApiError(
          409,
          `Inventory changed while placing your order. Please refresh your cart and try again.`
        );
      }

      if (updated.quantityAvailable === 0 && updated.isAvailable) {
        updated.isAvailable = false;
        await updated.save();
      }

      reserved.push({ product: updated, quantity: reqItem.quantity });
    }

    // 5. Server-side authoritative totals & financial breakdown
    const settings = await getPlatformSettings();
    let subtotal = 0;
    let totalDiscountSaved = 0;

    const orderItems = reserved.map(({ product, quantity }) => {
      const unitPrice = Number(product.discountedPrice);
      const originalPrice = Number(product.originalPrice);
      const lineSubtotal = Number((unitPrice * quantity).toFixed(2));
      subtotal += lineSubtotal;
      totalDiscountSaved += Number(((originalPrice - unitPrice) * quantity).toFixed(2));

      return {
        product: product._id,
        productNameSnapshot: product.name,
        unitPriceSnapshot: unitPrice,
        originalPriceSnapshot: originalPrice,
        quantity,
        subtotal: lineSubtotal,
      };
    });

    subtotal = Number(subtotal.toFixed(2));
    totalDiscountSaved = Number(totalDiscountSaved.toFixed(2));

    const deliveryFee =
      input.deliveryMethod === 'DELIVERY' ? Number(settings.defaultDeliveryFee) : 0;
    const totalAmount = Number((subtotal + deliveryFee).toFixed(2));

    const commissionPercent = Number(settings.commissionPercent);
    const platformCommission = Number(((subtotal * commissionPercent) / 100).toFixed(2));
    const merchantNetEarnings = Number((subtotal - platformCommission).toFixed(2));
    const courierCost =
      input.deliveryMethod === 'DELIVERY' ? Number(settings.courierCost) : 0;
    const platformContributionMargin = Number(
      (platformCommission + deliveryFee - courierCost).toFixed(2)
    );

    const paymentMethod =
      input.paymentMethod ||
      (input.deliveryMethod === 'DELIVERY' ? 'CASH_ON_DELIVERY' : 'CASH_ON_PICKUP');

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      ...(input.idempotencyKey ? { idempotencyKey: input.idempotencyKey } : {}),
      customer: customer._id,
      store: store._id,
      items: orderItems,
      subtotal,
      deliveryFee,
      discount: totalDiscountSaved,
      totalAmount,
      financials: {
        grossOrderValue: subtotal,
        commissionPercent,
        platformCommission,
        merchantNetEarnings,
        deliveryFee,
        courierCost,
        platformContributionMargin,
      },
      deliveryMethod: input.deliveryMethod,
      deliveryAddress: input.deliveryMethod === 'DELIVERY' ? input.deliveryAddress : store.address,
      customerPhone: input.customerPhone,
      notes: input.notes || '',
      paymentMethod,
      paymentStatus: 'PENDING',
      orderStatus: 'PENDING',
    });

    await order.populate('store', 'name city address phone');
    return { order, deduplicated: false };
  } catch (err) {
    // Rollback any reserved stock if order creation failed midway
    for (const item of reserved) {
      await Product.findByIdAndUpdate(item.product._id, {
        $inc: {
          quantityAvailable: item.quantity,
          quantitySold: -item.quantity,
        },
        $set: { isAvailable: true },
      });
    }
    throw err;
  }
}
