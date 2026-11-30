import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import * as nodemailer from "nodemailer";

admin.initializeApp();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "aceedward612@gmail.com",
    pass: "enrx dydg futm sihw",
  },
});

function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export const sendOTP = functions.https.onCall(async (request) => {
  const email = request.data?.email;
  if (!email) {
    throw new functions.https.HttpsError("invalid-argument", "Email required");
  }

  const otp = generateOTP();
  const expiresAt = Date.now() + 10 * 60 * 1000;

  await admin.firestore().collection("otpCodes").doc(email).set({
    otp,
    expiresAt,
    verified: false,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  await transporter.sendMail({
    from: "\"STMS App\" <aceedward612@gmail.com>",
    to: email,
    subject: "Your Verification Code — STMS",
    html: `
      <div style="font-family:Arial,sans-serif;max-width:480px;
        margin:0 auto;background:#0F172A;padding:40px;border-radius:16px;">
        <h2 style="color:#ffffff;margin-bottom:8px;">Verify Your Email</h2>
        <p style="color:#888888;font-size:14px;">
          Use this code to complete your registration
        </p>
        <div style="background:#1e1e1e;border:1px solid #2e2e2e;
          border-radius:12px;padding:24px;text-align:center;margin:24px 0;">
          <p style="color:#888888;font-size:12px;
            letter-spacing:2px;margin:0 0 8px;">YOUR CODE</p>
          <h1 style="color:#ffffff;font-size:42px;
            letter-spacing:12px;margin:0;">${otp}</h1>
        </div>
        <p style="color:#555555;font-size:12px;text-align:center;">
          Expires in <strong style="color:#888888">10 minutes</strong>
        </p>
      </div>
    `,
  });

  return {success: true};
});

export const verifyOTP = functions.https.onCall(async (request) => {
  const email = request.data?.email;
  const otp = request.data?.otp;

  if (!email || !otp) {
    throw new functions.https.HttpsError(
      "invalid-argument",
      "Email and OTP required"
    );
  }

  const doc = await admin
    .firestore()
    .collection("otpCodes")
    .doc(email)
    .get();

  if (!doc.exists) {
    throw new functions.https.HttpsError(
      "not-found",
      "OTP not found. Please request again."
    );
  }

  const docData = doc.data();
  if (!docData) {
    throw new functions.https.HttpsError("internal", "Data error");
  }

  if (Date.now() > docData.expiresAt) {
    await doc.ref.delete();
    throw new functions.https.HttpsError(
      "deadline-exceeded",
      "OTP expired. Please request again."
    );
  }

  if (docData.otp !== otp) {
    throw new functions.https.HttpsError(
      "unauthenticated",
      "Invalid OTP. Please try again."
    );
  }

  await doc.ref.delete();

  const usersSnap = await admin
    .firestore()
    .collection("companyOwners")
    .where("email", "==", email.toLowerCase())
    .get();

  if (!usersSnap.empty) {
    await usersSnap.docs[0].ref.update({emailVerified: true});
  }

  return {success: true};
});