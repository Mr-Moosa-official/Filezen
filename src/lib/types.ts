export type FileSystemItem = {
  id: string
  name: string
  type: 'folder' | 'file'
  parentId: string | null
  size?: string
  modifiedAt?: string
}
