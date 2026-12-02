import { RemoteImage } from "@/components/store/RemoteImage";

type Props = {
  displayName: string;
  username: string;
  biography: string;
  profileImageUrl: string | null;
  productCount: number;
  externalUrl?: string | null;
};

export function StoreProfile({
  displayName,
  username,
  biography,
  profileImageUrl,
  productCount,
  externalUrl,
}: Props) {
  return (
    <header className="border-b border-zinc-200 bg-white px-4 py-6">
      <div className="mx-auto flex max-w-lg flex-col items-center gap-4 text-center">
        <div className="relative h-24 w-24 overflow-hidden rounded-full border border-zinc-200 bg-zinc-100">
          {profileImageUrl ? (
            <RemoteImage
              src={profileImageUrl}
              alt={displayName}
              fill
              kind="avatar"
              priority
            />
          ) : (
            <span className="flex h-full items-center justify-center text-3xl text-zinc-400">
              {displayName.slice(0, 1)}
            </span>
          )}
        </div>
        <div>
          <h1 className="text-lg font-bold text-zinc-900">{displayName}</h1>
          <p className="text-sm text-zinc-500" dir="ltr">
            @{username}
          </p>
        </div>
        {biography ? (
          <p className="max-w-md text-sm leading-7 text-zinc-700 whitespace-pre-wrap">
            {biography}
          </p>
        ) : null}
        <p className="text-xs text-zinc-500">
          {productCount} محصول
          {externalUrl ? (
            <>
              {" · "}
              <a
                href={externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sky-600 underline"
              >
                لینک خارجی
              </a>
            </>
          ) : null}
        </p>
      </div>
    </header>
  );
}