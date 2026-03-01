import React, { useState, useCallback } from 'react'
import { useTickets } from '../context/TicketContext'
import { addHours } from '../utils/date'
import { uid } from '../utils/uid'

const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent']
const SLA_PRESETS = [
  { label: '4 h  – Urgent',  hours: 4  },
  { label: '8 h  – Same day', hours: 8  },
  { label: '24 h – Standard', hours: 24 },
  { label: '48 h – Normal',   hours: 48 },
  { label: '72 h – Low',      hours: 72 },
]

const PRIORITY_DESC = {
  Low:    'Minimal business impact',
  Medium: 'Moderate impact, standard SLA',
  High:   'Significant impact, expedited',
  Urgent: 'Critical, immediate attention',
}

const INITIAL = { title: '', customer: '', priority: 'Medium', assignee: '', tags: '', slaHours: 24 }

export default function TicketForm({ onDone }) {
  const { addTicket } = useTickets()
  const [form,   setForm]   = useState(INITIAL)
  const [errors, setErrors] = useState({})

  function set(field, value) {
    setForm(f => ({ ...f, [field]: value }))
    if (errors[field]) setErrors(e => ({ ...e, [field]: null }))
  }

  function validate() {
    const errs = {}
    if (!form.title.trim())    errs.title    = 'Title is required'
    if (!form.customer.trim()) errs.customer = 'Customer is required'
    const hours = Number(form.slaHours)
    if (!Number.isFinite(hours) || hours < 1) errs.slaHours = 'Enter a valid number of hours (min 1)'
    return errs
  }

  const handleSubmit = useCallback((e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) return setErrors(errs)

    const now = new Date()
    addTicket({
      id:         uid(),
      title:      form.title.trim(),
      customer:   form.customer.trim(),
      priority:   form.priority,
      status:     'Open',
      createdAt:  now.toISOString(),
      updatedAt:  now.toISOString(),
      dueAt:      addHours(now, Number(form.slaHours)).toISOString(),
      assignee:   form.assignee.trim() || 'Unassigned',
      tags:       form.tags.split(',').map(s => s.trim()).filter(Boolean),
    })
    onDone?.()
  }, [form, addTicket, onDone])

  return (
    <div className="max-w-2xl animate-fade-in">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">Create New Ticket</h1>
        <p className="text-gray-500 text-sm mt-1">Fill in the details below to open a support ticket.</p>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="card p-6 space-y-5">
          {/* Title */}
          <div>
            <label htmlFor="tf-title" className="block text-sm font-medium text-gray-700 mb-1.5">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              id="tf-title"
              type="text"
              value={form.title}
              onChange={e => set('title', e.target.value)}
              className={`field ${errors.title ? 'field-error' : ''}`}
              placeholder="Brief description of the issue"
            />
            {errors.title && <p className="mt-1 text-xs text-danger">{errors.title}</p>}
          </div>

          {/* Customer + Assignee */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="tf-customer" className="block text-sm font-medium text-gray-700 mb-1.5">
                Customer <span className="text-red-500">*</span>
              </label>
              <input
                id="tf-customer"
                type="text"
                value={form.customer}
                onChange={e => set('customer', e.target.value)}
                className={`field ${errors.customer ? 'field-error' : ''}`}
                placeholder="Company or contact name"
              />
              {errors.customer && <p className="mt-1 text-xs text-danger">{errors.customer}</p>}
            </div>
            <div>
              <label htmlFor="tf-assignee" className="block text-sm font-medium text-gray-700 mb-1.5">Assignee</label>
              <input
                id="tf-assignee"
                type="text"
                value={form.assignee}
                onChange={e => set('assignee', e.target.value)}
                className="field"
                placeholder="Leave blank for Unassigned"
              />
            </div>
          </div>

          {/* Priority */}
          <div>
            <p className="block text-sm font-medium text-gray-700 mb-2">Priority</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {PRIORITIES.map(p => (
                <button
                  type="button"
                  key={p}
                  onClick={() => set('priority', p)}
                  className={`
                    px-3 py-2.5 rounded-lg border text-sm font-medium text-left transition-all duration-150
                    ${form.priority === p
                      ? 'border-brand-500 bg-brand-50 text-brand-700 ring-2 ring-brand-200'
                      : 'border-surface-border bg-white text-gray-600 hover:border-gray-300 hover:bg-surface-subtle'
                    }
                  `}
                >
                  <div className="font-semibold">{p}</div>
                  <div className="text-xs opacity-70 mt-0.5 hidden sm:block">{PRIORITY_DESC[p]}</div>
                </button>
              ))}
            </div>
          </div>

          {/* SLA Hours */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">SLA Deadline</label>
            <div className="flex flex-wrap gap-2 mb-3">
              {SLA_PRESETS.map(p => (
                <button
                  type="button"
                  key={p.hours}
                  onClick={() => set('slaHours', p.hours)}
                  className={`
                    px-3 py-1.5 rounded-lg text-xs font-medium border transition-all duration-150
                    ${Number(form.slaHours) === p.hours
                      ? 'border-brand-500 bg-brand-50 text-brand-700'
                      : 'border-surface-border bg-white text-gray-600 hover:border-gray-300'
                    }
                  `}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <input
                id="tf-sla"
                type="number"
                min="1"
                value={form.slaHours}
                onChange={e => set('slaHours', e.target.value)}
                className={`field w-32 ${errors.slaHours ? 'field-error' : ''}`}
              />
              <span className="text-sm text-gray-500">hours</span>
            </div>
            {errors.slaHours && <p className="mt-1 text-xs text-danger">{errors.slaHours}</p>}
          </div>

          {/* Tags */}
          <div>
            <label htmlFor="tf-tags" className="block text-sm font-medium text-gray-700 mb-1.5">
              Tags <span className="text-gray-400 font-normal">(comma separated)</span>
            </label>
            <input
              id="tf-tags"
              type="text"
              value={form.tags}
              onChange={e => set('tags', e.target.value)}
              className="field"
              placeholder="billing, mobile, authentication"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 mt-5">
          <button type="button" onClick={onDone} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            Create Ticket
          </button>
        </div>
      </form>
    </div>
  )
}
