const nodemailer = require('nodemailer');

const createTransporter = () => {
  if (process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    return nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT) || 587,
      secure: Number(process.env.EMAIL_PORT) === 465,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }
  return null;
};

const sendTaskCreatedEmail = async (userEmail, task) => {
  const transporter = createTransporter();
  const subject = `Task Created: "${task.title}"`;
  const htmlContent = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; borderRadius: 12px; padding: 24px; background-color: #ffffff;">
      <div style="text-align: center; padding-bottom: 16px; border-bottom: 2px solid #6366f1;">
        <h2 style="color: #4f46e5; margin: 0;">Task Management System</h2>
      </div>
      <div style="padding: 20px 0;">
        <h3 style="color: #1f2937;">Task Confirmation Notification</h3>
        <p style="color: #4b5563; font-size: 15px;">Your task has been successfully created!</p>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0; background-color: #f9fafb; border-radius: 8px;">
          <tr>
            <td style="padding: 10px 14px; font-weight: bold; color: #374151;">Title:</td>
            <td style="padding: 10px 14px; color: #111827;">${task.title}</td>
          </tr>
          <tr>
            <td style="padding: 10px 14px; font-weight: bold; color: #374151;">Status:</td>
            <td style="padding: 10px 14px;"><span style="background-color: #fef3c7; color: #92400e; padding: 4px 8px; border-radius: 4px; font-size: 13px;">${task.status}</span></td>
          </tr>
          <tr>
            <td style="padding: 10px 14px; font-weight: bold; color: #374151;">Priority:</td>
            <td style="padding: 10px 14px; color: #111827;">${task.priority}</td>
          </tr>
          ${task.location ? `<tr><td style="padding: 10px 14px; font-weight: bold; color: #374151;">Location:</td><td style="padding: 10px 14px; color: #111827;">📍 ${task.location}</td></tr>` : ''}
          ${task.dueDate ? `<tr><td style="padding: 10px 14px; font-weight: bold; color: #374151;">Due Date:</td><td style="padding: 10px 14px; color: #111827;">📅 ${new Date(task.dueDate).toLocaleDateString()}</td></tr>` : ''}
        </table>
      </div>
    </div>
  `;

  if (transporter) {
    try {
      await transporter.sendMail({
        from: process.env.EMAIL_FROM || '"Task Manager" <no-reply@taskmanager.com>',
        to: userEmail,
        subject,
        html: htmlContent,
      });
      console.log(`[Email Service] Task created notification sent to ${userEmail}`);
    } catch (err) {
      console.error(`[Email Service Error] Failed to send email to ${userEmail}:`, err.message);
    }
  } else {
    console.log(`[Email Service Mock] (Creation Email for ${userEmail}): "${task.title}"`);
  }
};

const sendTaskCompletedEmail = async (userEmail, task) => {
  const transporter = createTransporter();
  const subject = `Task Completed 🎉: "${task.title}"`;
  const htmlContent = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 12px; padding: 24px; background-color: #ffffff;">
      <div style="text-align: center; padding-bottom: 16px; border-bottom: 2px solid #10b981;">
        <h2 style="color: #059669; margin: 0;">Task Management System</h2>
      </div>
      <div style="padding: 20px 0;">
        <h3 style="color: #065f46;">Great Job! Task Marked as DONE 🎉</h3>
        <p style="color: #4b5563; font-size: 15px;">You completed your task <strong>"${task.title}"</strong>.</p>
        <div style="background-color: #ecfdf5; border: 1px solid #a7f3d0; padding: 16px; border-radius: 8px; margin: 16px 0;">
          <p style="margin: 0; color: #047857; font-weight: 600;">Status: COMPLETED (DONE)</p>
          <p style="margin: 4px 0 0 0; color: #065f46; font-size: 13px;">Finished on ${new Date().toLocaleString()}</p>
        </div>
      </div>
    </div>
  `;

  if (transporter) {
    try {
      await transporter.sendMail({
        from: process.env.EMAIL_FROM || '"Task Manager" <no-reply@taskmanager.com>',
        to: userEmail,
        subject,
        html: htmlContent,
      });
      console.log(`[Email Service] Completion notification sent to ${userEmail}`);
    } catch (err) {
      console.error(`[Email Service Error] Failed to send completion email to ${userEmail}:`, err.message);
    }
  } else {
    console.log(`[Email Service Mock] (Completion Email for ${userEmail}): "${task.title}"`);
  }
};

module.exports = {
  sendTaskCreatedEmail,
  sendTaskCompletedEmail,
};
