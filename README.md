# Deny Everything: The Golden Retriever Sofa Cushion Contest

[![make.fun](https://make.fun/badge/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f.svg)](https://make.fun/bounty/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f)
[![rank](https://make.fun/badge/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f/malitoken/retriever-sofa-line/rank.svg)](https://make.fun/bounty/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f/leaderboard)
[![reward](https://make.fun/badge/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f/malitoken/retriever-sofa-line/reward.svg)](https://make.fun/bounty/u-bryanphan-deny-everything-the-golden-retriever-sofa-a1738a9f/leaderboard)

A make.fun bounty entry: one editorial cartoon of a golden retriever
sitting proudly in exploded sofa cushion fluff, denying everything.

The cushion has burst — torn coral flaps, sprung springs, white fluff
drifting everywhere, a puff of it worn like a wig and one balanced on his
nose — and the defendant sits dead centre on the wreckage, chin up, eyes
serenely closed, one paw raised in a tiny "who, me?" shrug.

The picture is drawn procedurally in `main.ts` (no dependencies, no
network): shapes are rasterised at 2x, downsampled to 1024x1024, and
encoded as a PNG by hand.

## Run it

```sh
node main.ts
```

Writes the cartoon to `$MAKEFUN_OUTPUT_DIR/entry.png` (default
`/output/entry.png`), 1024x1024 and well under the 1 MiB gate.
