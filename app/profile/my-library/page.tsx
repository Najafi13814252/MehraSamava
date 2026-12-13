import React, { Suspense } from 'react'
import UserLibrary from './_components/user-library'
import LibrarySkeleton from './_components/library-skeleton'

function MyLibraryPage() {
  return (
    <Suspense fallback={<LibrarySkeleton />}>
        <UserLibrary />
    </Suspense>
  )
}

export default MyLibraryPage