document.addEventListener('DOMContentLoaded', function () {
    const contactForm = document.getElementById('contactForm');
    const firstName = document.getElementById('firstName');
    const lastName = document.getElementById('lastName');
    const email = document.getElementById('email');
    const userid = document.getElementById('userid');
    const issue = document.getElementById('issue');
    const message = document.getElementById('message');
    
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();  // Prevent form from refreshing the page
        console.log("Form submitted");

        // Collecting data from the form inputs
        const firstNameValue = firstName.value;
        const lastNameValue = lastName.value;
        const emailValue = email.value;
        const userIdValue = userid.value;
        const issueValue = issue.value;

        // Construct the email body with form data
        const emailBody = `
        Name: ${firstNameValue} ${lastNameValue}<br>
        Email: ${emailValue}<br>
        User ID: ${userIdValue}<br>
        Issue: ${issueValue}<br>
        Message: ${message.value}
        `;

        // Sending the email using SMTP.js
        Email.send({
            SecureToken: "7b1ccbfe-5b0c-4a99-a514-6bf2cfb13ea9",  // Your valid SecureToken
            To: 'sudhanshumitkari2@gmail.com',  // Change this to your recipient email
            From: "sudhanshumitkari2@gmail.com",  // Ensure this matches your SMTP settings
            Subject: `New Contact Form Submission from ${firstNameValue} ${lastNameValue}`,
            Body: emailBody
        }).then(
            message => {
                if (message === "OK") {
                    alert("Message sent successfully!");  // Notify the user of success
                } else {
                    alert("Failed to send email: " + message);  // Display error message
                }
            }
        ).catch(error => console.error('Error:', error));  // Log errors to the console
    });
});

console.log("connectd");