import React from 'react';

export const ProfileCardSkeleton: React.FC = () => (
  <div
    aria-hidden="true"
    className="flex flex-col border border-[#E6DFD3] bg-white"
  >
    {/* 3:4 Portrait Shimmer */}
    <div className="aspect-[3/4] w-full animate-pulse bg-gradient-to-br from-[#FAF7F2] via-[#EFE8DC] to-[#E6DFD3]" />

    {/* Card Details Shimmer */}
    <div className="flex flex-1 flex-col p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="h-5 w-24 animate-pulse bg-[#EFE8DC]" />
          <div className="h-5 w-14 animate-pulse bg-[#F4EEE4]" />
        </div>
        <div className="h-4 w-14 animate-pulse bg-[#F4EEE4]" />
      </div>

      <div className="mt-2.5 h-3.5 w-3/4 animate-pulse bg-[#F4EEE4]" />

      <div className="mt-3.5 space-y-2 border-t border-[#E6DFD3] pt-3.5">
        <div className="h-4 w-4/5 animate-pulse bg-[#EFE8DC]" />
        <div className="h-3.5 w-3/5 animate-pulse bg-[#F4EEE4]" />
      </div>

      <div className="mt-auto flex items-center justify-between pt-4">
        <div className="h-3 w-20 animate-pulse bg-[#F4EEE4]" />
        <div className="h-3.5 w-20 animate-pulse bg-[#EFE8DC]" />
      </div>
    </div>
  </div>
);

interface ProfileGridSkeletonProps {
  count?: number;
  columns?: '3' | '4';
}

export const ProfileGridSkeleton: React.FC<ProfileGridSkeletonProps> = ({
  count = 4,
  columns = '4',
}) => (
  <div
    className={`grid grid-cols-1 gap-6 sm:grid-cols-2 ${
      columns === '3' ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
    }`}
  >
    {Array.from({ length: count }).map((_, idx) => (
      <ProfileCardSkeleton key={idx} />
    ))}
  </div>
);

export const ProfileDetailSkeleton: React.FC = () => (
  <div aria-hidden="true" className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
    {/* Top Nav & Action Bar Shimmer */}
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="h-5 w-32 animate-pulse bg-[#EFE8DC]" />
      <div className="flex items-center gap-2">
        <div className="h-9 w-28 animate-pulse border border-[#E6DFD3] bg-white" />
        <div className="h-9 w-36 animate-pulse border border-[#E6DFD3] bg-white" />
      </div>
    </div>

    <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
      {/* Left: Portrait Shimmer */}
      <div className="lg:col-span-5">
        <div className="aspect-[3/4] w-full animate-pulse border border-[#E6DFD3] bg-gradient-to-br from-[#FAF7F2] via-[#EFE8DC] to-[#E6DFD3]" />
      </div>

      {/* Right: Dossier Card Shimmer */}
      <div className="lg:col-span-7">
        <div className="border border-[#E6DFD3] bg-white p-6 sm:p-8">
          <div className="border-b border-[#E6DFD3] pb-5">
            <div className="flex items-center gap-3">
              <div className="h-3.5 w-16 animate-pulse bg-[#F4EEE4]" />
              <div className="h-3.5 w-24 animate-pulse bg-[#F4EEE4]" />
            </div>
            <div className="mt-3 flex items-center gap-3">
              <div className="h-8 w-36 animate-pulse bg-[#EFE8DC]" />
              <div className="h-6 w-16 animate-pulse bg-[#F4EEE4]" />
            </div>
          </div>

          <div className="divide-y divide-[#E6DFD3]">
            {[1, 2, 3, 4, 5].map((row) => (
              <div key={row} className="grid grid-cols-3 py-3.5">
                <div className="h-4 w-20 animate-pulse bg-[#F4EEE4]" />
                <div className="col-span-2 h-4 w-44 animate-pulse bg-[#EFE8DC]" />
              </div>
            ))}
          </div>

          <div className="mt-6 space-y-2.5 border-t border-[#E6DFD3] pt-6">
            <div className="h-3.5 w-28 animate-pulse bg-[#F4EEE4]" />
            <div className="h-4 w-full animate-pulse bg-[#EFE8DC]" />
            <div className="h-4 w-5/6 animate-pulse bg-[#EFE8DC]" />
            <div className="h-4 w-2/3 animate-pulse bg-[#F4EEE4]" />
          </div>

          <div className="mt-8 border-t border-[#E6DFD3] pt-6">
            <div className="h-28 w-full animate-pulse border border-[#E6DFD3] bg-[#FAF7F2]" />
          </div>
        </div>
      </div>
    </div>
  </div>
);

export const DashboardSkeleton: React.FC = () => (
  <div aria-hidden="true" className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
    <div className="flex items-end justify-between border-b border-[#E6DFD3] pb-6">
      <div className="space-y-2">
        <div className="h-3.5 w-24 animate-pulse bg-[#F4EEE4]" />
        <div className="h-8 w-40 animate-pulse bg-[#EFE8DC]" />
        <div className="h-3.5 w-32 animate-pulse bg-[#F4EEE4]" />
      </div>
      <div className="h-10 w-24 animate-pulse border border-[#E6DFD3] bg-white" />
    </div>

    <div className="mt-6 flex gap-2 border-b border-[#E6DFD3] pb-4">
      <div className="h-9 w-24 animate-pulse bg-[#EFE8DC]" />
      <div className="h-9 w-36 animate-pulse bg-[#F4EEE4]" />
      <div className="h-9 w-28 animate-pulse bg-[#F4EEE4]" />
    </div>

    <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
      <div className="h-64 animate-pulse border border-[#E6DFD3] bg-white p-6" />
      <div className="h-64 animate-pulse border border-[#E6DFD3] bg-white p-6" />
    </div>
  </div>
);
