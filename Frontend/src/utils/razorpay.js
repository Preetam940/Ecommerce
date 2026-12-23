import RazorpayCheckout from "@razorpay/razorpay-js/checkout";

export async function openRazorpayCheckout(options) {

  const { onPaymentFailed, ...checkoutOptions } = options;

  const razorpay = await RazorpayCheckout(checkoutOptions);

  if (onPaymentFailed) {
    razorpay.on("payment.failed", onPaymentFailed);
  }

  razorpay.open();
}