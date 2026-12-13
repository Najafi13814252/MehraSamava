import { Suspense } from "react";
import UserProfile from "./_components/user-profile";
import UserProfileSkeleton from "./_components/user-profile-skeleton";

function ProfilePage() {
    return(
        <Suspense fallback={<UserProfileSkeleton />}>
            <UserProfile />
        </Suspense>
    )

    
}

export default ProfilePage;
