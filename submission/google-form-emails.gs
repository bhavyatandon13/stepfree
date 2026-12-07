/**
 * StepFree concern form: emails for every new Google Form response.
 *
 * 1. Tells you (the form owner) that a client raised a concern.
 * 2. Tells the client their concern arrived and they'll get a reply within 2 days.
 *
 * Paste this into the form's Apps Script editor (form ⋮ menu → Apps Script),
 * then add a trigger: Triggers (clock icon) → Add Trigger → onFormSubmit,
 * event source "From form", event type "On form submit".
 *
 * The question titles below must match the form exactly.
 */

const QUESTION_NAME = "Your name";
const QUESTION_EMAIL = "Your email";
const QUESTION_ADDRESS = "Your address";
const QUESTION_CONCERN = "What is your concern?";

// Where the "new concern" alert goes. Leave empty to use the form owner's own email.
const NOTIFY_EMAIL = "";

function onFormSubmit(e) {
  const response = e.response;
  const answers = {};
  response.getItemResponses().forEach(function (item) {
    answers[item.getItem().getTitle()] = String(item.getResponse()).trim();
  });

  const name = answers[QUESTION_NAME] || "there";
  const email = response.getRespondentEmail() || answers[QUESTION_EMAIL] || "";
  const address = answers[QUESTION_ADDRESS] || "(not given)";
  const concern = answers[QUESTION_CONCERN] || "(empty)";
  const owner = NOTIFY_EMAIL || Session.getEffectiveUser().getEmail();

  // 1. Notification to you. Pressing Reply answers the client directly.
  const alert = {
    to: owner,
    subject: "New concern from " + name + " – StepFree",
    body:
      "A client has raised a concern on the StepFree form.\n\n" +
      "Name: " + name + "\n" +
      "Email: " + (email || "(not given)") + "\n" +
      "Address: " + address + "\n\n" +
      "Concern:\n" + concern + "\n\n" +
      "Received: " + Utilities.formatDate(response.getTimestamp(), "Asia/Kolkata", "d MMM yyyy, h:mm a") + " IST\n" +
      "Reply to this email to answer them. Please reply within 2 days.",
  };
  if (email) alert.replyTo = email;
  MailApp.sendEmail(alert);

  // 2. Automatic acknowledgement to the client.
  if (email) {
    MailApp.sendEmail({
      to: email,
      name: "StepFree",
      subject: "We got your concern – StepFree",
      body:
        "Hi " + name + ",\n\n" +
        "Thank you for contacting StepFree. We have received your concern and will reply within 2 days.\n\n" +
        "Your concern:\n" + concern + "\n\n" +
        "Warm wishes,\nThe StepFree team\nhttps://stepfree-psi.vercel.app",
    });
  }
}
