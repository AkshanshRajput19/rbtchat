import { useState } from "react";
import { recordWorkspacePlanPayment } from "./subscriptionManagementStore";
import {
  openRazorpayCheckout,
  verifyRazorpayPayment,
} from "../utils/razorpayCheckout";
import { useToast } from "../context/ToastContext";

const getSessionUser = () => {
  try {
    const session = JSON.parse(window.localStorage.getItem("rbtchatSession"));
    return session?.user || null;
  } catch {
    return null;
  }
};

function PaymentButton({ amount, planName, billingCycle = "monthly" }) {
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const normalizedAmount = planName === "Free" ? 0 : Number(amount) || 0;

  const handlePayment = async () => {
    setLoading(true);

    try {
      const sessionUser = getSessionUser();

      if (normalizedAmount <= 0) {
        recordWorkspacePlanPayment({
          planName,
          amount: 0,
          billingCycle,
          customerName: sessionUser?.name,
          customerEmail: sessionUser?.email,
          businessName: "RBTChat Workspace",
        });
        setLoading(false);
        toast.success("Free plan activated successfully.", "Plan Activated");
        return;
      }

      await openRazorpayCheckout({
        orderPayload: {
          amount: normalizedAmount,
          source: "dashboard",
          planName,
          billingCycle,
          businessName: "RBTChat Workspace",
        },
        description: `${planName} plan`,
        themeColor: "#4f46e5",
        onSuccess: async (paymentResponse, order) => {
          await verifyRazorpayPayment({
            orderId: order.id,
            paymentId: paymentResponse?.razorpay_payment_id,
            signature: paymentResponse?.razorpay_signature,
          });

          recordWorkspacePlanPayment({
            planName,
            amount: normalizedAmount,
            billingCycle,
            customerName: sessionUser?.name,
            customerEmail: sessionUser?.email,
            businessName: "RBTChat Workspace",
            paymentId: paymentResponse?.razorpay_payment_id,
            orderId: order.id,
          });
          setLoading(false);
          toast.success("Payment verified and plan activated successfully.", "Payment Successful");
        },
        onDismiss: () => {
          setLoading(false);
        },
        onFailure: (message) => {
          setLoading(false);
          toast.error(`Payment failed: ${message}`, "Transaction Failed");
        },
      });
    } catch (error) {
      setLoading(false);
      console.error("Payment Error:", error);
      toast.error(`Payment failed: ${error.message}`, "Payment Error");
    }
  };

  return (
    <button className="plan-btn" onClick={handlePayment} disabled={loading}>
      {loading
        ? "Processing..."
        : normalizedAmount <= 0
          ? "Activate Free"
          : `Upgrade to ${planName}`}
    </button>
  );
}

export default PaymentButton;
