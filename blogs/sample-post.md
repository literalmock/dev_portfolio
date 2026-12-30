---
title: How to write a post here
description: A sample post that shows every style the blog supports. Copy it, change the words, and you have a new blog.
date: 2026-12-30
draft: true
---

This is a sample, so you can see how a real post will look. It is marked as a draft, which means it only shows on localhost and never reaches the live site.

Scroll down and the dock turns into a small pill. It shows the title, and the ring fills as you read the whole post. Click it to jump to a section. Scroll up and the dock comes back.

## Add a new post

Put a Markdown file in the `blogs` folder. The file name becomes the link, so `caching-basics.md` opens at `/blogs/caching-basics`.

1. Create the file in `blogs/`
2. Fill in the details at the top
3. Write the post underneath
4. Push it to GitHub

The details at the top look like this:

```yaml
---
title: Caching, an inevitable evil
description: One or two lines for the blog list.
date: 2026-12-30
draft: true
---
```

They are all optional. Without a title, the first heading is used. Without a description, the first paragraph is used. Remove `draft: true` when the post is ready to go live.

## Writing text

Plain paragraphs do most of the work. You can make words **bold**, *italic* or ~~crossed out~~, mention `inline code`, and [link to other pages](https://github.com/literalmock).

> Quotes stand apart from the text, so use them for the line you want people to remember.

Lists are good for things that are easier to scan than to read:

- A point with no particular order
- Another one, with a nested list
  - Like this
  - And this
- [x] Checkboxes work
- [ ] Finished or not

## Showing code

Name the language after the three backticks to get colours. Every block has a copy button.

```ts
async function getUser(id: string) {
  const cached = await redis.get(`user:${id}`);
  if (cached) return JSON.parse(cached);

  const user = await db.users.findById(id);
  await redis.set(`user:${id}`, JSON.stringify(user), 'EX', 60);
  return user;
}
```

### Shell commands

Smaller headings show up in the section list too, indented under their parent.

```bash
git add blogs/caching-basics.md
git commit -m "Add caching post"
git push
```

## Images and tables

Save images in `blogs/images` and point to them from the post. Text in quotes after the path becomes a caption.

![Krikbuzz Live match centre](/projects/krikbuzz-live.webp "Krikbuzz Live, with a caption under the image")

Tables scroll sideways on small screens instead of squashing the text.

| Markdown | Result | Good for |
|---|---|---|
| `## Heading` | A new section | Splitting up the post |
| `> Quote` | A quote | One line worth keeping |
| `![alt](images/a.png)` | An image | Showing, not telling |

## Final words

That is everything. Below this you will find the comments, which use GitHub accounts, so there is no database to look after.
