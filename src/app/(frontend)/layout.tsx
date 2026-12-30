import React from 'react'
import './styles.css'

export const metadata = {
  description: 'Tạo trải bài Tarot và đặt câu hỏi tiếp theo về các lá bài của bạn.',
  title: 'Tripp Tarot & Chat Service',
}

export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props

  return (
    <html lang="vi">
      <body>
        <main>{children}</main>
      </body>
    </html>
  )
}
