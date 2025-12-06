import React, { useEffect, useState } from 'react'
import api from '../api'

export default function TodoApp(){
  const [todos, setTodos] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [processingIds, setProcessingIds] = useState(new Set())

  const fetchTodos = async () => {
    setLoading(true)
    try{
      const res = await api.get('/todos')
      setTodos(res.data)
    }catch(e){
      console.error(e)
    }finally{setLoading(false)}
  }

  useEffect(()=>{ fetchTodos() }, [])

  const handleAdd = async (e) =>{
    e.preventDefault()
    if(!title.trim()) return
    try{
      const res = await api.post('/todos', { title, description })
      setTodos(prev => [res.data, ...prev])
      setTitle('')
      setDescription('')
    }catch(e){ console.error(e) }
  }

  const toggle = async (id, completed) =>{
    if (processingIds.has(id)) return
    setProcessingIds(prev => new Set(prev).add(id))
    try{
      console.log('Toggling', id, 'to', !completed)
      const res = await api.put(`/todos/${id}`, { completed: !completed })
      console.log('Toggle response', res.data)
      setTodos(prev => prev.map(t => t._id === id ? res.data : t))
    }catch(e){
      console.error('Toggle error', e)
      alert('Failed to toggle todo. See console for details.')
    }finally{
      setProcessingIds(prev => {
        const copy = new Set(prev)
        copy.delete(id)
        return copy
      })
    }
  }

  const remove = async (id) =>{
    if (processingIds.has(id)) return
    setProcessingIds(prev => new Set(prev).add(id))
    try{
      console.log('Deleting', id)
      await api.delete(`/todos/${id}`)
      setTodos(prev => prev.filter(t => t._id !== id))
    }catch(e){
      console.error('Delete error', e)
      alert('Failed to delete todo. See console for details.')
    }finally{
      setProcessingIds(prev => {
        const copy = new Set(prev)
        copy.delete(id)
        return copy
      })
    }
  }

  return (
    <div className="w-full max-w-6xl mx-auto px-4 min-h-screen">
      <div className="flex flex-col md:flex-row gap-6 items-start">
        {/* Left: sticky notepad/form */}
        <div className="w-full md:w-1/2">
          <div className="md:sticky md:top-32">
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 transition-colors">
              <h1 className="text-2xl font-semibold text-slate-800 dark:text-slate-100 mb-4">NotePad</h1>

              <form onSubmit={handleAdd} className="flex flex-col gap-2 mb-0">
                <input
                  value={title}
                  onChange={e=>setTitle(e.target.value)}
                  placeholder="Title (required)"
                  className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-sky-300 transition bg-white dark:bg-slate-700 dark:text-slate-100 dark:border-slate-600"
                />

                <textarea
                  value={description}
                  onChange={e=>setDescription(e.target.value)}
                  placeholder="Description (optional)"
                  rows={4}
                  className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-sky-300 transition bg-white dark:bg-slate-700 dark:text-slate-100 dark:border-slate-600"
                />

                <div className="flex justify-end mt-2">
                  <button className="px-4 py-2 bg-sky-500 text-white rounded-md hover:bg-sky-600 active:scale-95 transition">Add</button>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Right: notes column (scrollable) */}
        <div className="w-full md:w-1/2">
          <div style={{ maxHeight: 'calc(100vh - 6rem)' }} className="overflow-y-auto space-y-3">
            {loading && <div className="text-sm text-slate-500">Loading...</div>}
            {!loading && todos.length === 0 && <div className="text-sm text-slate-500">No todos yet</div>}

            {todos.map(todo => (
              <div key={todo._id} className="flex flex-col p-3 border rounded-md hover:shadow-md transition bg-white dark:bg-slate-700 dark:border-slate-700">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <button disabled={processingIds.has(todo._id)} onClick={()=>toggle(todo._id, todo.completed)} className={`w-7 h-7 flex items-center justify-center rounded-full border ${todo.completed ? 'bg-green-400 text-white' : 'bg-white dark:bg-slate-800'}`}>
                      {todo.completed ? '✓' : ''}
                    </button>
                    <div>
                      <div className={`text-slate-800 dark:text-slate-100 ${todo.completed ? 'line-through text-slate-400 dark:text-slate-400' : ''}`}>{todo.title}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="text-xs text-slate-400 dark:text-slate-400 mr-2">{new Date(todo.createdAt).toLocaleString()}</div>
                    <button disabled={processingIds.has(todo._id)} onClick={()=>remove(todo._id)} className="text-red-500 hover:text-red-700 transition">Delete</button>
                  </div>
                </div>

                {todo.description && <div className="mt-2 text-sm text-slate-600 dark:text-slate-300">{todo.description}</div>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
