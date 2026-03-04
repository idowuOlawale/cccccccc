import './globals.css'

export const metadata = {
  title: 'Claude Chatbot',
  description: 'AI chatbot powered by Claude',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
