export interface MessageTemplate {
  name: string;
  limit: number;
  content: string;
}

export const TEMPLATES: MessageTemplate[] = [
  {
    name: "First Update",
    limit: 2500,
    content: `Hi there,

I hope you are doing well. Regarding your latest instructions, I've completed the following updates:

01. I've designed the website following your references.
02. I've made the website fully responsive, ensuring optimal viewing across all devices.
03. I've created all the pages following your previous website.
04. I've added the logo and used it as the brand logo.
05. I've also created the policy pages.

Here is the website URL: [paste your project link here]

Important Notes:
I've used placeholder images and dummy content for now. Once you provide the final content, I will replace everything.

Please have a look at your end. If you have any modifications or changes, please let me know and I will update it promptly.

Thank you.

Best regards,`,
  },
  {
    name: "Progress Update",
    limit: 2500,
    content: `Hi there,

I hope you're having a wonderful day. This is just a quick work-in-progress update.

I wanted to share the current progress of your website as I continue building it to match your vision. Please note that this is not the final version, just an early preview so you can see how things are shaping up.

You can view the progress here: [paste your project link here]

Please feel free to check the current version and let me know if you have any specific changes or suggestions. I'll be sure to consider your thoughts as I continue the design.

Thank you again for your patience and understanding. I'll send a full update as soon as possible.

Best regards,`,
  },
  {
    name: "Revision Update",
    limit: 2500,
    content: `Hi there,

I hope you are doing well. Regarding your latest instructions, I've completed the following updates:

01. [describe the first change]
02. [describe the second change]
03. [describe the third change]

Here is the updated website URL: [paste your project link here]

Please have a look at your end. If you need any further adjustments, please let me know and I will modify it as specified and return it to you promptly.

Thank you.

Best regards,`,
  },
  {
    name: "Delivery Message",
    limit: 2500,
    content: `Hi there,

I hope you are doing well. As per your instructions, I've completed all the following tasks:

01. I've designed the website following your references.
02. I've made the website fully responsive, ensuring optimal viewing across all devices.
03. I've created all the pages following your previous website.
04. I've added the logo and used it as the brand logo.

Here is the website URL: [paste your project link here]

Since I have completed all the tasks on my end, I am delivering this project to you.

No worries about this delivery. After approving it, you will get 30 days of ongoing support from me. In the meantime, if you need any changes or modifications, you can let me know in my Fiverr inbox and I will take care of the rest.

Please let me know your thoughts on moving forward.

Thank you.

Best regards,`,
  },
  {
    name: "Follow-Up",
    limit: 2500,
    content: `Hi there,

I hope you're doing well!

I just wanted to check in. Have you had a chance to look at the full site? Once you do, please let me know if there are any modifications or changes you'd like to make. I'll work on them promptly and send you an updated and improved version.

Looking forward to hearing from you!

Best regards,`,
  },
  {
    name: "Meeting Follow-Up",
    limit: 2500,
    content: `Hi there,

Just following up to see if you're available for the meeting I mentioned earlier. Let me know if any time between 8 AM to 6 PM (GMT+6) works for you, or feel free to suggest a time that suits you best.

We can use the meeting option available here on Fiverr.

Looking forward to your response.

Best regards,`,
  },
  {
    name: "Extension Request",
    limit: 400,
    content: `I'm still working on your last modification and I'll send the update as soon as possible. Since the delivery time is about to end, I sent a delivery time extension request so that I can complete it in the meantime. Please accept the extension request.

Thank you.`,
  },
  {
    name: "Thank You / Closing",
    limit: 2500,
    content: `Hi there,

Thank you so much for trusting me with this project. It was a pleasure working with you, and I'm glad we could bring your idea to life.

If you need any help with the website in the future, or if you have another project in mind, please feel free to message me here anytime. I'll be happy to help.

Wishing you and your business all the best!

Best regards,`,
  },
];
