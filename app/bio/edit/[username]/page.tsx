'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Plus, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

interface BioLink {
    id?: string
    title: string
    url: string
}

export default function EditBioPage({ params }: { params: { username: string } }) {
    const { data: session } = useSession()
    const router = useRouter()
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [name, setName] = useState('')
    const [bio, setBio] = useState('')
    const [image, setImage] = useState('')
    const [uploading, setUploading] = useState(false)
    const [links, setLinks] = useState<BioLink[]>([{ title: '', url: '' }])

    useEffect(() => {
        fetchBioPage()
    }, [])

    const fetchBioPage = async () => {
        try {
            const res = await fetch(`/api/bio/${params.username}`)
            const data = await res.json()
            setName(data.name)
            setBio(data.bio || '')
            setImage(data.image || '')
            setLinks(data.links.length ? data.links : [{ title: '', url: '' }])
        } catch (error) {
            toast.error('Failed to load bio page')
        } finally {
            setLoading(false)
        }
    }

    const addLink = () => {
        setLinks([...links, { title: '', url: '' }])
    }

    const removeLink = (index: number) => {
        setLinks(links.filter((_, i) => i !== index))
    }

    const updateLink = (index: number, field: keyof BioLink, value: string) => {
        const updated = [...links]
        updated[index][field] = value
        setLinks(updated)
    }

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        setUploading(true)
        const formData = new FormData()
        formData.append('file', file)

        try {
            const res = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
            })
            const data = await res.json()
            setImage(data.url)
            toast.success('Image uploaded!')
        } catch (error) {
            toast.error('Upload failed')
        } finally {
            setUploading(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)

        try {
            const res = await fetch(`/api/bio/${params.username}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name,
                    bio,
                    image,
                    links: links.filter(l => l.title && l.url)
                }),
            })

            if (res.ok) {
                toast.success('Bio page updated!')
                router.push(`/u/${params.username}`)
            } else {
                toast.error('Failed to update')
            }
        } catch (error) {
            toast.error('Failed to update')
        } finally {
            setSaving(false)
        }
    }

    if (loading) return <div className="text-center pt-24">Loading...</div>

    return (
        <main className="min-h-screen pt-24 pb-20 px-4">
            <div className="max-w-3xl mx-auto">
                <h1 className="text-4xl font-bold mb-8">Edit Bio Page</h1>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium mb-2">Display Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full px-4 py-3 rounded-lg border"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">Bio</label>
                        <textarea
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            rows={3}
                            className="w-full px-4 py-3 rounded-lg border"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">Upload Image</label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            disabled={uploading}
                            className="w-full px-4 py-3 rounded-lg border"
                        />
                        {uploading && <p className="text-xs text-gray-500 mt-1">Uploading...</p>}
                        <p className="text-xs text-gray-500 mt-1">Or enter URL below</p>
                    </div>

                    {/* <div>
                        <label className="block text-sm font-medium mb-2">Image URL</label>
                        <input
                            type="url"
                            value={image}
                            onChange={(e) => setImage(e.target.value)}
                            className="w-full px-4 py-3 rounded-lg border"
                        />
                    </div> */}

                    <div>
                        <label className="block text-sm font-medium mb-2">Links</label>
                        <div className="space-y-4">
                            {links.map((link, index) => (
                                <div key={index} className="flex gap-3">
                                    <input
                                        type="text"
                                        placeholder="Title"
                                        value={link.title}
                                        onChange={(e) => updateLink(index, 'title', e.target.value)}
                                        className="flex-1 px-4 py-2 rounded-lg border"
                                    />
                                    <input
                                        type="url"
                                        placeholder="URL"
                                        value={link.url}
                                        onChange={(e) => updateLink(index, 'url', e.target.value)}
                                        className="flex-1 px-4 py-2 rounded-lg border"
                                    />
                                    {links.length > 1 && (
                                        <button type="button" onClick={() => removeLink(index)} className="text-red-500">
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                        <button type="button" onClick={addLink} className="mt-3 text-purple-600">
                            <Plus className="w-4 h-4 inline" /> Add Link
                        </button>
                    </div>

                    <button
                        type="submit"
                        disabled={saving}
                        className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg"
                    >
                        {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </form>
            </div>
        </main>
    )
}