import { useEffect, useState } from 'react'
import { supabase } from './supabase'

const storage = supabase.storage.from('item-images')

export default function App() {
  // MEMORY
  const [title, setTitle] = useState('')
  const [items, setItems] = useState([])
  const [editId, setEditId] = useState(null)
  const [file, setFile] = useState(null) // chosen image

  // READ
  async function loadItems() {
    const { data, error } = await supabase.from('items').select('*').order('id')
    if (error) alert(error.message)
    else setItems(data)
  }

  useEffect(() => {
    loadItems()
  }, [])

  // CREATE and UPDATE
  async function handleSubmit(e) {
    e.preventDefault()
    const form = e.target
    if (title.trim() === '') return

    const row = { title: title }
    const oldItem = items.find((item) => item.id === editId)

    // if an image was chosen, upload it first
    if (file) {
      const name = Date.now() + '-' + crypto.randomUUID()
      const { error } = await storage.upload(name, file)
      if (error) return alert(error.message)
      row.image_path = name
    }

    const result = editId === null
      ? await supabase.from('items').insert(row)
      : await supabase.from('items').update(row).eq('id', editId)

    if (result.error) return alert(result.error.message)

    // remove the replaced image
    if (file && oldItem?.image_path) await storage.remove([oldItem.image_path])

    form.reset()
    setTitle('')
    setFile(null)
    setEditId(null)
    loadItems()
  }

  // DELETE
  async function handleDelete(item) {
    const { error } = await supabase.from('items').delete().eq('id', item.id)
    if (error) return alert(error.message)
    if (item.image_path) await storage.remove([item.image_path])
    loadItems()
  }

  // SCREEN
  return (
    <div>
      <form onSubmit={handleSubmit}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} />
        <input type="file" accept="image/png,image/jpeg,image/webp"
          onChange={(e) => setFile(e.target.files[0] ?? null)} />
        <button>{editId === null ? 'Save' : 'Update'}</button>
      </form>

      <ul>
        {items.map((item) => (
          <li key={item.id}>
            {item.image_path && (
              <img src={storage.getPublicUrl(item.image_path).data.publicUrl}
                alt={item.title} width="100" />
            )}
            {item.title}
            <button onClick={() => { setEditId(item.id); setTitle(item.title) }}>Edit</button>
            <button onClick={() => handleDelete(item)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  )
}