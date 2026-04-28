'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import IntakeForm from '@/components/tickets/IntakeForm'

export default function NewTicketPage() {
  const router = useRouter()
  const [success, setSuccess] = useState<string | null>(null)

  const handleTicketCreated = (ticketId: string) => {
    setSuccess(`Ticket #${ticketId} created successfully!`)
    setTimeout(() => {
      router.push(`/tickets/${ticketId}`)
    }, 1500)
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-bold mb-8">New Ticket</h1>

      {success && (
        <div className="mb-6 p-4 bg-green-50 text-green-700 rounded-lg border border-green-200">
          {success}
        </div>
      )}

      <IntakeForm onSuccess={handleTicketCreated} />
    </div>
  )
}
