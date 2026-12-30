# ShadowByte Linux Explorer

[**Open the explorer ↗**](https://shadowbyte-linux-explorer.luckycuckoo512.chatgpt.site/) &nbsp; · &nbsp; [English & Tanglish walkthroughs](https://shadowbyte-linux-explorer.luckycuckoo512.chatgpt.site/library.html) &nbsp; · &nbsp; [YouTube](https://www.youtube.com/@5h4d0wby73)

What happens between typing `cat hello.txt` and seeing `Hello, World!` on your screen?

[![Animated cold read. The kernel checks the page cache, requests a block from the drive, then copies 13 bytes into cat’s buffer for printing.](Linux-Explorer/assets/read-flow.gif)](https://shadowbyte-linux-explorer.luckycuckoo512.chatgpt.site/#cat@11)

One line of `strace` gives you both ends of the story.

```text
read(3, "Hello, World!\n", 131072) = 13
```

**131072** is how many bytes `cat` has room for. **13** is how many it got, including the newline. What happened in between?

In this example, Linux had to fetch a **4 KiB block** from disk. [Pause at the transfer](https://shadowbyte-linux-explorer.luckycuckoo512.chatgpt.site/#cat@15) and open **Memory & fd**. The drive fills one page in RAM. [Two steps later](https://shadowbyte-linux-explorer.luckycuckoo512.chatgpt.site/#cat@17), Linux copies just those 13 bytes into a different page belonging to `cat`.

That leaves a copy in the page cache. Run the same command again while the page is still there, and Linux can skip the disk read.

## Pick a question

| Try this | Follow what happens |
| --- | --- |
| [`cat hello.txt`](https://shadowbyte-linux-explorer.luckycuckoo512.chatgpt.site/#cat) | How does a filename turn into file descriptor 3? |
| [Power button → login](https://shadowbyte-linux-explorer.luckycuckoo512.chatgpt.site/#boot) | How does Linux find the real root filesystem? |
| [`echo "hello" > file.txt`](https://shadowbyte-linux-explorer.luckycuckoo512.chatgpt.site/#write) | When the prompt returns, is the file safely on disk? |
| [`./my_app`](https://shadowbyte-linux-explorer.luckycuckoo512.chatgpt.site/#exec) | What changes when a process replaces its own program? |
| [`cat hello.txt \| grep "hello"`](https://shadowbyte-linux-explorer.luckycuckoo512.chatgpt.site/#pipe) | What if grep starts reading before cat writes anything? |
| [`malloc(1UL << 30)`](https://shadowbyte-linux-explorer.luckycuckoo512.chatgpt.site/#malloc) | Why can a 1 GiB allocation barely move RAM usage? |
| [`curl http://example.com`](https://shadowbyte-linux-explorer.luckycuckoo512.chatgpt.site/#curl) | How do bytes get from the network card to the terminal? |

Start in **Simple** mode. Switch to **Deep internals** at any step to see the kernel path. Use **Sequence** to check what came before, or **Copy step link** to send someone straight to the part you’re discussing.

> The guided examples simulate one possible Linux x86-64 execution path. Your machine may use different calls, addresses and buffer sizes. Imported traces show your actual syscall records. Page tables, DMA and kernel internals are only illustrated in the guided examples.

## Try it yourself

<details>
<summary><strong>Compare the example with a real Linux trace</strong></summary>

With `strace` installed, run these commands in a scratch directory.

```sh
printf 'Hello, World!\n' > hello.txt
strace -o trace.log cat hello.txt
```

Open **Import strace → Choose trace file** and select `trace.log`. Find the `openat` for `hello.txt`, then look for the `read` using the descriptor it returned. You may see several library reads first.

Writing the file just before reading it can leave the data in RAM. The same `read` line can appear whether Linux used the cache or fetched the data from disk.

The viewer parses files locally and forgets them on reload. It reads up to 2 MB and 500 recognized calls. Split or resumed calls may be skipped. Following a growing file is experimental and requires a browser with `showOpenFilePicker` on HTTPS or localhost.

Check logs for private paths and file contents before sharing them.

</details>

<details>
<summary><strong>Run the explorer locally or host your own copy</strong></summary>

Open the folder containing `index.html`. In the source checkout, that’s `dist/`. In the downloadable ZIP, it’s the top-level folder.

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Visit [localhost:8080](http://localhost:8080/). For static hosting, publish that same folder. The HTML, CSS, JavaScript, SVG and fonts are ready to serve.

</details>

<details>
<summary><strong>Add a walkthrough or fix a step</strong></summary>

For a correction, share the step link, what you expected and a reference or sanitized trace. Include your kernel version and filesystem if they affect the result.

For a new guided flow, copy an `add(...)` block in `flows.js`. Pick a unique ID and glossary keys from `concepts`. Each line describes one event.

```text
path|label|title|plain explanation|deep explanation|syscall or boot log|state changes
```

For example, this event goes from the kernel (2) to memory (3). The empty log field means the cache lookup happens inside a syscall.

```text
23|cache hit|The page is ready|Linux already has the bytes in RAM.|The file’s address_space contains an uptodate folio at index 0.||cache=HIT
```

Regular flows use 0 for the process, 1 for the syscall interface, 2 for the kernel, 3 for memory and 4 for the device. Boot has its own six lanes. Separate state changes with semicolons.

Check both views, both explanation modes and all three inspector tabs. Rewind one step to catch state that appears too early. Include a manual page or kernel source reference with your change.

The separate English and Tanglish library keeps its lessons in `topics.js`.

</details>

---

Built by [ShadowByte](https://github.com/5H4D0WBY73) · Inspired by [Protocol Explorer](https://protocol-explorer-alpha.vercel.app/)

Font licenses are included. The application code has no license specified yet.
