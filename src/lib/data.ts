import type { FileSystemItem } from './types'

export const initialFileSystem: FileSystemItem[] = [
  { id: '1', name: 'Documents', type: 'folder', parentId: null },
  { id: '2', name: 'Images', type: 'folder', parentId: null },
  { id: '10', name: 'Personal', type: 'folder', parentId: null },
  { id: '12', name: 'Music', type: 'folder', parentId: null },
  { id: '13', name: 'Videos', type: 'folder', parentId: null },
  { id: '14', name: 'Software', type: 'folder', parentId: null },
  {
    id: '3',
    name: 'Work Project Plan.md',
    type: 'file',
    parentId: null,
    size: '2.5 MB',
    modifiedAt: '2024-05-20',
  },
  {
    id: '15',
    name: 'system_backup.zip',
    type: 'file',
    parentId: null,
    size: '1.2 GB',
    modifiedAt: '2024-01-15'
  },
  // Inside Documents
  {
    id: '4',
    name: 'Resume_2024.pdf',
    type: 'file',
    parentId: '1',
    size: '128 KB',
    modifiedAt: '2024-05-18',
  },
  {
    id: '5',
    name: 'Taxes 2023.xlsx',
    type: 'file',
    parentId: '1',
    size: '45 KB',
    modifiedAt: '2024-04-10',
  },
  {
    id: '9',
    name: 'client-feedback.docx',
    type: 'file',
    parentId: '1',
    size: '230 KB',
    modifiedAt: '2024-05-21',
  },
  { id: '16', name: 'Contracts', type: 'folder', parentId: '1' },
  {
    id: '17',
    name: 'NDA_template.doc',
    type: 'file',
    parentId: '16',
    size: '88 KB',
    modifiedAt: '2022-11-30'
  },
  // Inside Images
  { id: '6', name: 'Vacation Photos', type: 'folder', parentId: '2' },
  { id: '18', name: 'Design Assets', type: 'folder', parentId: '2' },
  {
    id: '7',
    name: 'beach-sunset.jpg',
    type: 'file',
    parentId: '6',
    size: '4.1 MB',
    modifiedAt: '2023-08-15',
  },
  {
    id: '8',
    name: 'mountain-hike.png',
    type: 'file',
    parentId: '6',
    size: '6.8 MB',
    modifiedAt: '2023-08-22',
  },
  {
    id: '19',
    name: 'logo.svg',
    type: 'file',
    parentId: '18',
    size: '15 KB',
    modifiedAt: '2024-03-03'
  },
  {
    id: '20',
    name: 'brand-guidelines.pdf',
    type: 'file',
    parentId: '18',
    size: '12.3 MB',
    modifiedAt: '2024-03-05'
  },
  // Inside Personal
  {
    id: '11',
    name: 'budget.csv',
    type: 'file',
    parentId: '10',
    size: '12 KB',
    modifiedAt: '2024-05-01',
  },
  {
    id: '21',
    name: 'journal.txt',
    type: 'file',
    parentId: '10',
    size: '5 KB',
    modifiedAt: '2024-05-22'
  },
  // Inside Music
  {
    id: '22',
    name: 'lofi-beats.mp3',
    type: 'file',
    parentId: '12',
    size: '5.4 MB',
    modifiedAt: '2023-10-01'
  },
  {
    id: '23',
    name: 'classical-mix.wav',
    type: 'file',
    parentId: '12',
    size: '34 MB',
    modifiedAt: '2023-09-15'
  },
  // Inside Videos
  {
    id: '24',
    name: 'tutorial.mp4',
    type: 'file',
    parentId: '13',
    size: '150 MB',
    modifiedAt: '2024-02-20'
  },
  {
    id: '25',
    name: 'family-gathering.mov',
    type: 'file',
    parentId: '13',
    size: '820 MB',
    modifiedAt: '2023-12-25'
  },
  // Inside Software
  {
    id: '26',
    name: 'utility-tool-v1.2.dmg',
    type: 'file',
    parentId: '14',
    size: '85 MB',
    modifiedAt: '2024-04-30'
  },
  {
    id: '27',
    name: 'license.txt',
    type: 'file',
    parentId: '14',
    size: '2 KB',
    modifiedAt: '2024-04-30'
  },
]
