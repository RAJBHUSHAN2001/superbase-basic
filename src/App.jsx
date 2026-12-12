
import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import './App.css'

// Connect to the Supabase Storage bucket used for product images.
const imageFolder = supabase.storage.from('item-images')

// Extract the stored filename from a public image URL.
// This filename is needed when replacing or deleting a stored image.
function getFileName(imageUrl) {
  return imageUrl.split('/').pop()
}

export default function App() {

  // ---------- FORM FIELDS ----------
  // Store the values entered by the user

  const [title, setTitle] = useState('')
  const [width, setWidth] = useState('')
  const [bladeCount, setBladeCount] = useState('')
  const [color, setColor] = useState('')
  const [imageFile, setImageFile] = useState(null)

  // ---------- PRODUCT DATA ----------
  // Store products loaded from Supabase
  // editId identifies the product currently being edited

  const [items, setItems] = useState([])
  const [editId, setEditId] = useState(null)

  // ---------- LOAD PRODUCTS ----------

  async function loadItems() {

    const { data, error } = await supabase
      .from('items')
      .select('*')
      .order('id')

    if (error) {
      alert(error.message)
      return
    }

    setItems(data)
  }

  // Load products when the page opens
  useEffect(() => {
    loadItems()
  }, [])

  // ---------- CLEAR FORM ----------

  function clearForm() {
    setTitle('')
    setWidth('')
    setBladeCount('')
    setColor('')
    setImageFile(null)
    setEditId(null)
  }

  // ---------- SAVE PRODUCT ----------

  async function saveItem(e) {

    e.preventDefault()

    // Check that the product has a name
    if (title.trim() === '') {
      alert('Please enter a product name')
      return
    }

    // Convert the number of blades into a number
    let bladeNumber = null

    if (bladeCount !== '') {

      bladeNumber = Number(bladeCount)

      if (!Number.isInteger(bladeNumber) || bladeNumber < 0) {
        alert('Number of blades must be a whole number')
        return
      }
    }

    // Prepare product details for Supabase
    const data = {
      title: title.trim(),
      width: width.trim(),
      blade_size: bladeNumber,
      color: color.trim()
    }

    // Upload an image if one was selected
    let uploadedName = null

    if (imageFile) {

      // Give every uploaded image a unique file name
      uploadedName = Date.now() + '-' + crypto.randomUUID()

      const { error } = await imageFolder.upload(
        uploadedName,
        imageFile
      )

      if (error) {
        alert(error.message)
        return
      }

      // Get the public URL of the uploaded image
      data.image_url = imageFolder.getPublicUrl(uploadedName).data.publicUrl
    }

    // Insert a new product or update an existing one
    let result

    if (editId === null) {
      result = await supabase.from('items').insert(data)
    } else {
      result = await supabase.from('items').update(data).eq('id', editId)
    }

    // If saving fails, remove the newly uploaded image
    if (result.error) {

      if (uploadedName) {
        await imageFolder.remove([uploadedName])
      }

      alert(result.error.message)
      return
    }

    // Find the previous product details
    const oldItem = items.find((item) => item.id === editId)

    // Delete the previous image if it was replaced
    if (imageFile && oldItem && oldItem.image_url) {
      await imageFolder.remove([
        getFileName(oldItem.image_url)
      ])
    }

    // Clear the form and refresh the product list
    e.target.reset()
    clearForm()
    await loadItems()
  }

  // ---------- EDIT PRODUCT ----------

  function startEdit(item) {

    // Copy existing product details into the form
    setEditId(item.id)
    setTitle(item.title)
    setWidth(item.width || '')
    setBladeCount(item.blade_size ?? '')
    setColor(item.color || '')
    setImageFile(null)
  }

  // ---------- DELETE PRODUCT ----------

  async function deleteItem(item) {

    // Ask for confirmation before deleting
    const confirmDelete = window.confirm(
      'Delete "' + item.title + '"?'
    )

    if (!confirmDelete) {
      return
    }

    // Delete the product from the database
    const { error } = await supabase
      .from('items')
      .delete()
      .eq('id', item.id)

    if (error) {
      alert(error.message)
      return
    }

    // Delete its image from Supabase Storage
    if (item.image_url) {
      await imageFolder.remove([
        getFileName(item.image_url)
      ])
    }

    // Refresh the catalogue
    await loadItems()
  }

  // ---------- PRODUCT CATALOGUE ----------

  return (
    <div className="page">

      {/* Catalogue header */}
      <header>
        <h1>magnific</h1>
        <p>DESIGNER FANS</p>
      </header>

      {/* Product form */}
      <section className="admin">

        <h2>{editId === null ? 'Add Product' : 'Edit Product'}</h2>

        <form onSubmit={saveItem}>

          <label>
            Product Name
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>

          <label>
            Width
            <input
              value={width}
              onChange={(e) => setWidth(e.target.value)}
            />
          </label>

          <label>
            Number of Blades
            <input
              type="number"
              min="0"
              step="1"
              value={bladeCount}
              onChange={(e) => setBladeCount(e.target.value)}
            />
          </label>

          <label>
            Colours
            <input
              value={color}
              onChange={(e) => setColor(e.target.value)}
              placeholder="Black, White"
            />
          </label>

          <label>
            Product Image
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => setImageFile(e.target.files[0] ?? null)}
            />
          </label>

          <button type="submit">
            {editId === null ? 'Save Product' : 'Update Product'}
          </button>

          {editId !== null && (
            <button type="button" onClick={clearForm}>
              Cancel
            </button>
          )}

        </form>
      </section>

      {/* Product collection */}
      <main className="catalogue">

        <h2>Our Collection</h2>

        {items.map((item) => (

          <article className="product" key={item.id}>

            {/* Product name */}
            <div className="product-heading">

              <div>
                <p className="brand">MAGNIFIC DESIGNER FANS</p>
                <h3>{item.title}</h3>
              </div>

            </div>

            {/* Large product image */}
            <div className="product-image">

              {item.image_url ? (
                <img src={item.image_url} alt={item.title} />
              ) : (
                <p>Product image not available</p>
              )}

            </div>

            {/* Product specifications */}
            <div className="product-bottom">

              <div className="product-specs">

                {item.blade_size != null && (
                  <div className="spec">
                    <strong>{item.blade_size}</strong>
                    <span>NUMBER OF BLADES</span>
                  </div>
                )}

                {item.width && (
                  <div className="spec">
                    <strong>{item.width}</strong>
                    <span>WIDTH</span>
                  </div>
                )}

                {item.color && (
                  <div className="spec">
                    <strong>{item.color}</strong>
                    <span>AVAILABLE COLOURS</span>
                  </div>
                )}

              </div>

              {/* Product editing controls */}
              <div className="actions">

                <button onClick={() => startEdit(item)}>
                  Edit
                </button>

                <button onClick={() => deleteItem(item)}>
                  Delete
                </button>

              </div>

            </div>

          </article>

        ))}

      </main>

    </div>
  )
}