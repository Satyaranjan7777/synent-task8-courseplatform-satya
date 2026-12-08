const crypto = require('crypto');
const mongoose = require('mongoose');
const razorpay = require('../config/razorpay');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Payment = require('../models/Payment');
const {
  sendEmail,
  getEnrollmentConfirmationEmailTemplate,
} = require('../utils/sendEmail');

const sendEnrollmentEmailSafely = async ({ user, courseTitle, amount, paymentId }) => {
  try {
    await sendEmail({
      to: user.email,
      subject: `Enrollment Confirmed: ${courseTitle}`,
      html: getEnrollmentConfirmationEmailTemplate({
        name: user.name,
        courseTitle,
        amount,
        paymentId,
      }),
    });
  } catch (emailError) {
    console.error('Enrollment confirmation email failed:', emailError.message);
  }
};

const createOrder = async (req, res, next) => {
  try {
    const { courseId } = req.body;

    if (!courseId || !mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({ message: 'Valid courseId is required' });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const existingEnrollment = await Enrollment.findOne({
      user: req.user._id,
      course: course._id,
    });
    if (existingEnrollment) {
      return res
        .status(409)
        .json({ message: 'You are already enrolled in this course' });
    }

    if (course.price === 0) {
      const enrollment = await Enrollment.create({
        user: req.user._id,
        course: course._id,
      });

      await sendEnrollmentEmailSafely({
        user: req.user,
        courseTitle: course.title,
        amount: 0,
        paymentId: 'FREE',
      });

      return res.status(201).json({
        freeEnrollment: true,
        enrolled: true,
        courseTitle: course.title,
        enrollment,
        message: 'Enrolled in free course successfully',
      });
    }

    const amountInPaise = Math.round(course.price * 100);
    const receipt = `rcpt_${Date.now()}_${req.user._id.toString().slice(-6)}`;

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt,
    });

    await Payment.create({
      user: req.user._id,
      course: course._id,
      razorpayOrderId: order.id,
      amount: course.price,
      status: 'created',
    });

    return res.status(200).json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
      courseTitle: course.title,
    });
  } catch (error) {
    next(error);
  }
};

const verifyPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (
      typeof razorpay_order_id !== 'string' ||
      !razorpay_order_id.trim() ||
      typeof razorpay_payment_id !== 'string' ||
      !razorpay_payment_id.trim() ||
      typeof razorpay_signature !== 'string' ||
      !razorpay_signature.trim()
    ) {
      return res.status(400).json({
        message:
          'razorpay_order_id, razorpay_payment_id, and razorpay_signature are required',
      });
    }

    const payment = await Payment.findOne({
      razorpayOrderId: razorpay_order_id,
      user: req.user._id,
    });

    if (!payment) {
      return res.status(404).json({ message: 'Payment order not found' });
    }

    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const expectedBuf = Buffer.from(expectedSignature, 'utf8');
    const receivedBuf = Buffer.from(razorpay_signature, 'utf8');

    const isValidSignature =
      expectedBuf.length === receivedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, receivedBuf);

    if (!isValidSignature) {
      payment.status = 'failed';
      await payment.save();
      return res.status(400).json({ message: 'Payment signature verification failed' });
    }

    payment.status = 'paid';
    payment.razorpayPaymentId = razorpay_payment_id;
    await payment.save();

    const enrollment = await Enrollment.findOneAndUpdate(
      { user: req.user._id, course: payment.course },
      { $setOnInsert: { user: req.user._id, course: payment.course } },
      { upsert: true, new: true }
    );

    const course = await Course.findById(payment.course).select('title');
    await sendEnrollmentEmailSafely({
      user: req.user,
      courseTitle: course ? course.title : 'Your Course',
      amount: payment.amount,
      paymentId: razorpay_payment_id,
    });

    return res.status(200).json({
      message: 'Payment verified and enrollment confirmed',
      enrollment,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  verifyPayment,
};
