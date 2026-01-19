'use client'

import React, { useState, useMemo, useCallback, useTransition } from 'react'
import { initialFileSystem } from '@/lib/data'
import type { FileSystemItem } from '@/lib/types'
import { useToast } from '@/hooks/use-toast'
import {
  File,
  Folder,
  Home,
  Loader2,
  MoreVertical,
  Search,
  FolderPlus,
  Upload,
  Download,
  Trash2,
  Edit,
  FileText,
  FileImage,
  FileVideo,
  FileArchive,
  FileAudio,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover'
import { FileZenLogo } from './file-zen-logo'
import { getSuggestions } from '@/app/actions'
import { Progress } from './ui/progress'
import { Label } from './ui/label'

const getFileIcon = (fileName: string) => {
  const extension = fileName.split('.').pop()?.toLowerCase()
  switch (extension) {
    case 'pdf':
      return <FileText className="size-8 text-red-500" />
    case 'docx':
    case 'doc':
      return <FileText className="size-8 text-blue-500" />
    case 'md':
      return <FileText className="size-8 text-gray-500" />
    case 'jpg':
    case 'jpeg':
    case 'png':
    case 'gif':
      return <FileImage className="size-8 text-purple-500" />
    case 'mp4':
    case 'mov':
      return <FileVideo className="size-8 text-orange-500" />
    case 'mp3':
    case 'wav':
      return <FileAudio className="size-8 text-yellow-500" />
    case 'zip':
    case 'rar':
      return <FileArchive className="size-8 text-amber-700" />
    default:
      return <File className="size-8 text-gray-400" />
  }
}

export function FileExplorer() {
  const [items, setItems] = useState<FileSystemItem[]>(initialFileSystem)
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null)
  const [actionTarget, setActionTarget] = useState<FileSystemItem | null>(null)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [isRenameDialogOpen, setIsRenameDialogOpen] = useState(false)
  const [isCreateFolderDialogOpen, setIsCreateFolderDialogOpen] =
    useState(false)
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false)
  const [newName, setNewName] = useState('')
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isUploading, setIsUploading] = useState(false)

  const { toast } = useToast()

  const handleNavigate = (folderId: string | null) => {
    setCurrentFolderId(folderId)
  }

  const currentItems = useMemo(
    () => items.filter(item => item.parentId === currentFolderId),
    [items, currentFolderId]
  )

  const allItemNames = useMemo(() => items.map(item => item.name), [items])

  const breadcrumbs = useMemo(() => {
    const path: FileSystemItem[] = []
    let currentId = currentFolderId
    while (currentId) {
      const folder = items.find(item => item.id === currentId)
      if (folder) {
        path.unshift(folder)
        currentId = folder.parentId
      } else {
        break
      }
    }
    return path
  }, [items, currentFolderId])

  const handleDelete = () => {
    if (!actionTarget) return
    const itemsToDelete = new Set<string>([actionTarget.id])
    if (actionTarget.type === 'folder') {
      const findChildren = (folderId: string) => {
        items.forEach(item => {
          if (item.parentId === folderId) {
            itemsToDelete.add(item.id)
            if (item.type === 'folder') {
              findChildren(item.id)
            }
          }
        })
      }
      findChildren(actionTarget.id)
    }
    setItems(currentItems =>
      currentItems.filter(item => !itemsToDelete.has(item.id))
    )
    toast({
      title: 'Deleted!',
      description: `"${actionTarget.name}" and its contents have been deleted.`,
    })
    setIsDeleteDialogOpen(false)
    setActionTarget(null)
  }

  const handleRename = () => {
    if (!actionTarget || !newName.trim()) return
    setItems(currentItems =>
      currentItems.map(item =>
        item.id === actionTarget.id ? { ...item, name: newName.trim() } : item
      )
    )
    toast({
      title: 'Renamed!',
      description: `"${actionTarget.name}" was renamed to "${newName.trim()}".`,
    })
    setIsRenameDialogOpen(false)
    setActionTarget(null)
    setNewName('')
  }

  const handleCreateFolder = () => {
    if (!newName.trim()) return
    const newFolder: FileSystemItem = {
      id: new Date().getTime().toString(),
      name: newName.trim(),
      type: 'folder',
      parentId: currentFolderId,
    }
    setItems(currentItems => [...currentItems, newFolder])
    toast({
      title: 'Folder Created!',
      description: `Folder "${newName.trim()}" has been created.`,
    })
    setIsCreateFolderDialogOpen(false)
    setNewName('')
  }

  const handleUpload = () => {
    if (!newName.trim()) return
    setIsUploading(true)
    setUploadProgress(0)

    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval)
          return 100
        }
        return prev + 10
      })
    }, 200)

    setTimeout(() => {
      const newFile: FileSystemItem = {
        id: new Date().getTime().toString(),
        name: newName.trim(),
        type: 'file',
        parentId: currentFolderId,
        size: `${(Math.random() * 5 + 1).toFixed(1)} MB`,
        modifiedAt: new Date().toISOString().split('T')[0],
      }
      setItems(currentItems => [...currentItems, newFile])
      setIsUploading(false)
      setIsUploadDialogOpen(false)
      setNewName('')
      toast({
        title: 'File Uploaded!',
        description: `File "${newName.trim()}" has been uploaded.`,
      })
    }, 2500)
  }

  const handleDownload = (item: FileSystemItem) => {
    toast({
      title: 'Downloading...',
      description: `Your download for "${item.name}" has started.`,
    })
  }

  const openDeleteDialog = (item: FileSystemItem) => {
    setActionTarget(item)
    setIsDeleteDialogOpen(true)
  }

  const openRenameDialog = (item: FileSystemItem) => {
    setActionTarget(item)
    setNewName(item.name)
    setIsRenameDialogOpen(true)
  }

  const AiSuggester = () => {
    const [query, setQuery] = useState('')
    const [suggestions, setSuggestions] = useState<string[]>([])
    const [isPending, startTransition] = useTransition()

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newQuery = e.target.value
      setQuery(newQuery)
      if (newQuery.length > 1) {
        startTransition(async () => {
          const result = await getSuggestions({
            currentFiles: allItemNames,
            userQuery: newQuery,
          })
          setSuggestions(result.suggestedFiles)
        })
      } else {
        setSuggestions([])
      }
    }

    return (
      <Popover open={query.length > 1 && suggestions.length > 0}>
        <PopoverTrigger asChild>
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={handleInputChange}
              placeholder="Ask AI to find files..."
              className="w-full pl-10"
            />
            {isPending && (
              <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />
            )}
          </div>
        </PopoverTrigger>
        <PopoverContent
          className="w-[var(--radix-popover-trigger-width)] p-1"
          align="start"
        >
          <div className="flex flex-col gap-1">
            <p className="p-2 text-xs font-semibold text-muted-foreground">
              Suggested Files
            </p>
            {suggestions.map((suggestion, index) => (
              <Button
                key={index}
                variant="ghost"
                className="w-full justify-start"
                onClick={() => {
                  const foundItem = items.find(
                    item => item.name === suggestion
                  )
                  if (foundItem) {
                    handleNavigate(foundItem.parentId)
                  }
                  setQuery('')
                  setSuggestions([])
                }}
              >
                {suggestion}
              </Button>
            ))}
          </div>
        </PopoverContent>
      </Popover>
    )
  }

  const FileSystemGridItem = ({ item }: { item: FileSystemItem }) => {
    const isFolder = item.type === 'folder'

    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Card
            className="group cursor-pointer overflow-hidden transition-all hover:shadow-md hover:-translate-y-1"
            onDoubleClick={() => isFolder && handleNavigate(item.id)}
          >
            <CardHeader className="p-4 flex items-center justify-center">
              {isFolder ? (
                <Folder className="size-8 text-primary" />
              ) : (
                getFileIcon(item.name)
              )}
            </CardHeader>
            <CardContent className="p-2 pt-0 text-center">
              <p className="text-sm font-medium truncate">{item.name}</p>
            </CardContent>
            <CardFooter className="p-2 pt-0 text-xs text-muted-foreground">
              {item.size && <p>{item.size}</p>}
            </CardFooter>
            <div className="absolute top-2 right-2">
              <MoreVertical className="size-4 opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
          </Card>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {!isFolder && (
            <DropdownMenuItem onClick={() => handleDownload(item)}>
              <Download className="mr-2" /> Download
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onClick={() => openRenameDialog(item)}>
            <Edit className="mr-2" /> Rename
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive"
            onClick={() => openDeleteDialog(item)}
          >
            <Trash2 className="mr-2" /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }

  return (
    <div className="container mx-auto px-4 py-6 sm:px-6 lg:px-8">
      <header className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b">
        <FileZenLogo />
        <div className="w-full sm:w-auto sm:max-w-md flex-1">
          <AiSuggester />
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setIsUploadDialogOpen(true)}>
            <Upload />
            Upload File
          </Button>
          <Button
            variant="outline"
            onClick={() => setIsCreateFolderDialogOpen(true)}
          >
            <FolderPlus />
            New Folder
          </Button>
        </div>
      </header>

      <div className="mt-6">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink
                asChild
                className="flex items-center gap-2 cursor-pointer"
              >
                <a onClick={() => handleNavigate(null)}>
                  <Home className="h-4 w-4" />
                  Home
                </a>
              </BreadcrumbLink>
            </BreadcrumbItem>
            {breadcrumbs.map(folder => (
              <React.Fragment key={folder.id}>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink
                    asChild
                    className="cursor-pointer"
                  >
                    <a onClick={() => handleNavigate(folder.id)}>
                      {folder.name}
                    </a>
                  </BreadcrumbLink>
                </BreadcrumbItem>
              </React.Fragment>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="mt-6">
        {currentItems.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
            {currentItems.map(item => (
              <FileSystemGridItem key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-muted-foreground">
            <p>This folder is empty.</p>
          </div>
        )}
      </div>

      {/* Dialogs */}
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete "
              {actionTarget?.name}" and all its contents.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={handleDelete}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={isRenameDialogOpen} onOpenChange={setIsRenameDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename "{actionTarget?.name}"</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="rename-input">New name</Label>
            <Input
              id="rename-input"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleRename()}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRenameDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleRename}>Rename</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={isCreateFolderDialogOpen}
        onOpenChange={setIsCreateFolderDialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Folder</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="folder-name-input">Folder name</Label>
            <Input
              id="folder-name-input"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleCreateFolder()}
              placeholder="e.g. 'Projects'"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateFolderDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateFolder}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload a File</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div>
              <Label htmlFor="file-name-input">File name</Label>
              <Input
                id="file-name-input"
                value={newName}
                onChange={e => setNewName(e.target.value)}
                placeholder="e.g. 'presentation.pptx'"
                disabled={isUploading}
              />
            </div>
            {isUploading && (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Uploading...</p>
                <Progress value={uploadProgress} />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsUploadDialogOpen(false)}
              disabled={isUploading}
            >
              Cancel
            </Button>
            <Button onClick={handleUpload} disabled={isUploading || !newName.trim()}>
              {isUploading ? <Loader2 className="animate-spin" /> : 'Upload'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
