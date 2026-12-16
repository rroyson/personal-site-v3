import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';

export async function POST(request: NextRequest) {
  try {
    // Check if required environment variables are set
    if (!process.env.RESEND_API_KEY || !process.env.TO_EMAIL) {
      console.error('Contact form needs RESEND_API_KEY and TO_EMAIL');
      return NextResponse.json(
        { error: 'Contact form is not configured. Please try the social media links below.' },
        { status: 503 }
      );
    }

    const resend = new Resend(process.env.RESEND_API_KEY);
    const body = await request.json();
    const { name, email, message } = body;

    // Validate required fields
    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      );
    }

    // Send email using Resend
    // Plain text only, so visitor input is never interpreted as markup.
    const { error } = await resend.emails.send({
      from: process.env.FROM_EMAIL || 'contact@roboyson.dev',
      to: [process.env.TO_EMAIL],
      subject: `New Contact Form Message from ${name}`,
      text: `
New Contact Form Submission

Name: ${name}
Email: ${email}

Message:
${message}

This message was sent from your portfolio contact form.
      `,
    });

    // Resend reports rejections in the result; it does not throw.
    if (error) {
      console.error('Resend rejected contact message:', error);
      return NextResponse.json(
        { error: 'That did not send. Try again, or reach me on LinkedIn.' },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Contact form error:', error);
    return NextResponse.json(
      { error: 'Failed to send message' },
      { status: 500 }
    );
  }
}