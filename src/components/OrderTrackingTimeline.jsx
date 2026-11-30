const DELIVERY_STEPS = [
  { key: 'PENDING', ar: 'تم الطلب', en: 'Placed' },
  { key: 'PREPARING', ar: 'التجهيز', en: 'Preparing' },
  { key: 'READY_FOR_PICKUP', ar: 'مع المندوب', en: 'Ready' },
  { key: 'OUT_FOR_DELIVERY', ar: 'في الطريق', en: 'On the Way' },
  { key: 'DELIVERED', ar: 'تم التسليم', en: 'Delivered' },
];

const PICKUP_STEPS = [
  { key: 'PENDING', ar: 'تم الحجز', en: 'Reserved' },
  { key: 'PREPARING', ar: 'التجهيز', en: 'Preparing' },
  { key: 'READY_FOR_PICKUP', ar: 'جاهز للاستلام', en: 'Ready' },
  { key: 'DELIVERED', ar: 'تم الاستلام', en: 'Picked Up' },
];

const STATUS_DESCRIPTIONS = {
  PENDING: {
    ar: 'تم إرسال طلبك للمتجر وبانتظار التأكيد.',
    en: 'Order sent to the store and awaiting confirmation.',
  },
  ACCEPTED: {
    ar: 'تم تأكيد طلبك وبدأ المتجر في مراجعته.',
    en: 'Store accepted your order.',
  },
  PREPARING: {
    ar: 'المتجر يجهز منتجاتك وتغليفها الآن.',
    en: 'Store is preparing and packing your items.',
  },
  READY_FOR_PICKUP: {
    arDelivery: 'الطلب جاهز وفي انتظار استلام مندوب التوصيل.',
    arPickup: 'طلبك جاهز الآن للاستلام المباشر من المتجر.',
    enDelivery: 'Packed and waiting for courier pickup.',
    enPickup: 'Ready for pickup at the store counter.',
  },
  OUT_FOR_DELIVERY: {
    ar: 'مندوب التوصيل في الطريق إليك الآن (تقدير الوصول 20-35 دقيقة).',
    en: 'Courier is on the way to your address (ETA 20-35 mins).',
  },
  DELIVERED: {
    ar: 'تم تسليم الطلب بنجاح.',
    en: 'Order completed and delivered.',
  },
  CANCELLED: {
    ar: 'تم إلغاء هذا الطلب.',
    en: 'This order was cancelled.',
  },
  REJECTED: {
    ar: 'تعذر تنفيذ هذا الطلب من المتجر.',
    en: 'This order was declined by the store.',
  },
};

function getActiveStepIndex(status, isPickup) {
  if (status === 'PENDING') return 0;
  if (status === 'ACCEPTED' || status === 'PREPARING') return 1;
  if (status === 'READY_FOR_PICKUP') return 2;
  if (status === 'OUT_FOR_DELIVERY') return isPickup ? 2 : 3;
  if (status === 'DELIVERED') return isPickup ? 3 : 4;
  return -1;
}

export function getStatusLabel(status, isAr) {
  const map = {
    PENDING: isAr ? 'قيد التأكيد' : 'Pending',
    ACCEPTED: isAr ? 'تم التأكيد' : 'Accepted',
    PREPARING: isAr ? 'قيد التجهيز' : 'Preparing',
    READY_FOR_PICKUP: isAr ? 'جاهز للاستلام' : 'Ready',
    OUT_FOR_DELIVERY: isAr ? 'في الطريق إليك' : 'On the Way',
    DELIVERED: isAr ? 'تم التسليم' : 'Delivered',
    CANCELLED: isAr ? 'ملغي' : 'Cancelled',
    REJECTED: isAr ? 'مرفوض' : 'Declined',
  };
  return map[status] || status;
}

export default function OrderTrackingTimeline({ order, lang = 'ar' }) {
  const isAr = lang === 'ar';
  const isPickup = order.deliveryMethod === 'PICKUP';
  const isStopped = ['CANCELLED', 'REJECTED'].includes(order.orderStatus);
  const steps = isPickup ? PICKUP_STEPS : DELIVERY_STEPS;
  const currentIdx = getActiveStepIndex(order.orderStatus, isPickup);

  const rawInfo = STATUS_DESCRIPTIONS[order.orderStatus];
  let statusHint = '';
  if (order.orderStatus === 'READY_FOR_PICKUP' && rawInfo) {
    statusHint = isAr
      ? isPickup
        ? rawInfo.arPickup
        : rawInfo.arDelivery
      : isPickup
      ? rawInfo.enPickup
      : rawInfo.enDelivery;
  } else if (rawInfo) {
    statusHint = isAr ? rawInfo.ar : rawInfo.en;
  }

  return (
    <div className="tracking-box">
      {!isStopped && (
        <div className="tracking-steps" role="list" aria-label={isAr ? 'تتبع مراحل الطلب' : 'Order progress'}>
          {steps.map((step, idx) => {
            const isDone = idx < currentIdx || (order.orderStatus === 'DELIVERED' && idx === currentIdx);
            const isCurrent = idx === currentIdx && order.orderStatus !== 'DELIVERED';
            return (
              <div
                key={step.key}
                role="listitem"
                className={`tracking-step${isDone ? ' is-done' : ''}${isCurrent ? ' is-current' : ''}`}
              >
                <div className="tracking-step-dot" aria-hidden="true">
                  {isDone ? '✓' : idx + 1}
                </div>
                <span className="tracking-step-label">{isAr ? step.ar : step.en}</span>
              </div>
            );
          })}
        </div>
      )}

      {statusHint && <p className="tracking-status-hint">{statusHint}</p>}

      {!isPickup && order.assignedDeliveryPerson && !isStopped && (
        <div className="tracking-courier-bar">
          <div>
            <span className="tracking-courier-label">
              {isAr ? 'مندوب التوصيل:' : 'Assigned Courier:'}
            </span>{' '}
            <strong>{order.assignedDeliveryPerson.name}</strong>
          </div>
          {order.assignedDeliveryPerson.phone && (
            <a
              href={`tel:${order.assignedDeliveryPerson.phone}`}
              className="tracking-call-btn"
              dir="ltr"
            >
              {order.assignedDeliveryPerson.phone}
            </a>
          )}
        </div>
      )}
    </div>
  );
}
