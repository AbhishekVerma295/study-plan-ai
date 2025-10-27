import React from 'react'

export default function LoginPage() {
  const onSubmit = (e) => {
    e.preventDefault()
    // Demo only – backend returns demo user; no JWT stored.
    alert('Demo login: use the app without authentication.')
  }
  return (
    <div className="max-w-md mx-auto bg-white rounded shadow p-6">
      <h2 className="text-2xl font-bold mb-4">Login</h2>
      <form onSubmit={onSubmit} className="space-y-3">
        <div>
          <label className="text-sm text-gray-600">Username</label>
          <input name="username" className="w-full border rounded px-3 py-2" defaultValue="demo" />
        </div>
        <div>
          <label className="text-sm text-gray-600">Password</label>
          <input type="password" name="password" className="w-full border rounded px-3 py-2" defaultValue="demo" />
        </div>
        <button className="px-4 py-2 bg-indigo-600 text-white rounded">Login</button>
      </form>
    </div>
  )
}
