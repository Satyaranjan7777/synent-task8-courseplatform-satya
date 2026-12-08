import toast from 'react-hot-toast';
import api from '../api/axios';

let razorpayScriptPromise = null;

export const loadRazorpayScript = () => {
  if (window.Razorpay) {
    return Promise.resolve(true);
  }
  if (razorpayScriptPromise) {
    return razorpayScriptPromise;
  }

  razorpayScriptPromise = new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      razorpayScriptPromise = null;
      resolve(false);
    };
    document.body.appendChild(script);
  });

  return razorpayScriptPromise;
};

export const enrollWithRazorpay = async ({
  courseId,
  user,
  onSuccess,
  onFinally,
}) => {
  try {
    const { data } = await api.post('/payment/create-order', { courseId });

    if (data.freeEnrollment) {
      toast.success(data.message || 'Enrolled in free course!');
      onSuccess?.();
      onFinally?.();
      return;
    }

    const loaded = await loadRazorpayScript();
    if (!loaded || !window.Razorpay) {
      toast.error('Failed to load Razorpay checkout. Please try again.');
      onFinally?.();
      return;
    }

    const options = {
      key: data.keyId,
      amount: data.amount,
      currency: data.currency,
      order_id: data.orderId,
      name: 'Online Course Platform',
      description: data.courseTitle,
      prefill: {
        name: user?.name || '',
        email: user?.email || '',
      },
      handler: async (response) => {
        try {
          const verifyRes = await api.post('/payment/verify', {
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });
          toast.success(
            verifyRes.data?.message || 'Payment verified! You are enrolled.'
          );
          onSuccess?.();
        } catch (verifyError) {
          const msg =
            verifyError.response?.data?.message ||
            'Payment verification failed. Please contact support.';
          toast.error(msg);
        } finally {
          onFinally?.();
        }
      },
      modal: {
        ondismiss: () => {
          toast.error('Payment checkout was closed.');
          onFinally?.();
        },
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.on('payment.failed', (failureResponse) => {
      const msg =
        failureResponse?.error?.description || 'Payment failed. Please try again.';
      toast.error(msg);
      onFinally?.();
    });
    rzp.open();
  } catch (error) {
    const msg =
      error.response?.data?.message || 'Unable to initiate enrollment.';
    toast.error(msg);
    onFinally?.();
  }
};
