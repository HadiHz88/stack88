---
title: 'File uploads'
description: 'Files go straight from the browser to the bucket, checked on both sides and cleaned up when nobody saves them.'
section: 'Features'
order: 3
lesson: uploads
---

Sending a file through your API ties up a request for as long as the upload lasts and makes the API
the limit on its size. Here the browser sends the file to the bucket itself, with a URL the API
signed for that one file.

Profile images are the working example. The bucket is S3 everywhere: AWS S3, Cloudflare R2 or any
compatible store in production, and a RustFS container that `pnpm services:up` starts on your
machine.

## Three requests

| Request                             | Goes to    | Does                                                 |
| ----------------------------------- | ---------- | ---------------------------------------------------- |
| `POST /v1/users/me/image/upload`    | the API    | checks type and size, answers a signed URL and a key |
| `PUT <signed URL>`                  | the bucket | sends the file                                       |
| `PUT /v1/users/me/image` with `key` | the API    | checks the file arrived, then saves it on the user   |

In the web app they are three lines:

```ts title="apps/web/src/features/users/hooks/useProfileImageUpload.ts"
mutationFn: async (file: File) => {
  const target = await createImageUpload(toImageUploadRequest(file, USER_IMAGE_MAX_BYTES));
  await uploadToSignedUrl(target, file);

  return updateImage(target.key);
},
```

## What is checked

- **Before anything is sent**, `toImageUploadRequest` refuses a wrong type or size in the browser,
  with the same limits the API uses.
- **When signing**, the API picks the name, `avatars/<userId>/<uuid>.<ext>`. The client never does.
  The URL works for ten minutes, for that type and that exact length.
- **When saving**, the key must be in the caller's own folder and the file must be there. A file of
  the wrong type or size is deleted and refused.

PNG, JPEG, WebP and GIF are allowed, up to 2 MB for a profile image. SVG is left out on purpose: it
can carry a script, and the API serves these files from its own address.

## Serving the file

The API streams the image from `/v1/users/<userId>/image/<file>`. Each upload has a new name, so
browsers may keep it for a year and a replaced image shows at once.

That address is public: whoever has it can open it, and the random name is what protects it. That
suits an avatar. For a private document, write a route that checks the session first.

## Files nobody saved

Someone picks a photo, then closes the tab. The file is in the bucket and nothing points at it. A
[scheduled job](/docs/scheduled-jobs/) deletes files over a day old that no user refers to, every
night. Replacing or removing an image deletes the old file right away.

Give each environment its own bucket. In a shared one, staging would delete the images only
production knows about.

## Accept another kind of image

`ImageUploadsService` in `core/storage` holds everything that is not about users. A new domain
gives it a folder, an owner and a size limit:

| Method          | Use it to                                                           |
| --------------- | ------------------------------------------------------------------- |
| `sign`          | answer a signed upload under a key it picks                         |
| `accept`        | check the file arrived and is an image within your limit            |
| `serve`         | stream it, with caching headers                                     |
| `deleteQuietly` | drop a replaced file without failing the request                    |
| `deleteUnused`  | clean up from a job, given a function that says which keys are used |

Build the request schema with `imageUploadRequestSchema(MAX_BYTES)` from `@stack88/schemas`, so the
API and the browser share the limit. The posts example does this for cover images.

## In production

Two settings are easy to miss, and each one blocks every upload:

- **The bucket's CORS rules.** The browser talks to the bucket directly, so the bucket must allow
  your web origin. Put it in `docker/storage-cors.json` and apply the file:

  ```sh
  aws s3api put-bucket-cors --bucket <name> --cors-configuration file://docker/storage-cors.json
  ```

- **`VITE_STORAGE_URL` in the web build.** It adds the bucket to the Content-Security-Policy. A
  build without it stops with an error.

The API's key needs permission to list the bucket as well as read and write it, since the nightly
job lists the files.

A single signed `PUT` suits images. For video, `@nestjs/storage` can sign an upload in parts, so a
dropped connection repeats one part rather than the whole file. That is not wired here.
