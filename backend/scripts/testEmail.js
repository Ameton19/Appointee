
import "dotenv/config";
import { sendEmail } from "../utils/emailService.js";

const testEmail = async () => {
  try {
    await sendEmail({
      to: "tobindibiah12@gmail.com",
      subject: "Appointee Email Test",
      html: `
        <h2>Welcome to Appointee!</h2>
        <p>Your email service is successfully connected.</p>
        <p>We're getting closer to making Appointee fully functional.</p>
      `,
    });

    console.log("Test email completed successfully.");
  } catch (error) {
    console.error("Test email failed:", error.message);
  }
};

testEmail();
