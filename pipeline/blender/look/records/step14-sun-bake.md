# The light bake of Phase 0, step 14: measurements

Written Dec 2, 2026, 7:47 PM MT by `node pipeline/blender/look/record.mjs`. Data only: the same numbers as `step14-sun-bake.json` beside this file. The scripts: branch `agent/pipeline`, commit `8744e0e`. Every number is MEASURED on the machine named unless it says otherwise.

- Machine: 4 CPUs (Intel(R) Xeon(R) Processor @ 2.90GHz), 7957 MB, linux 6.1.155 x64, Node v20.20.2. No graphics card: Cycles on the CPU.
- Blender 4.5.17 LTS (2f5ec98689b8), run with no window; its archive's sha256 equal to the release's own list.
- Scene: the heavy test scene (a stand-in), 813 pieces, 628,356 triangles, 111,068 charts, 3,438.54 m2 of surfaces and 110,000 leaves. `out/work/testscene/pieces.json` sha256 `b0faf28dc90acc4f1d63fe22dc76426a6fd4f9c1f265bbea17096650ce64e5e9`.
- The bake: one group, `sun`; one sun lamp of strength 1, white, towards [0.33, 0.259, -0.908]; black world; diffuse light, direct and indirect, colour off; fixed samples, seed 1936, no adaptive sampling; margin 0; one atlas a bake.

## The bakes

| Run | Atlas | Samples | Threads | Texels covered | Texels a metre | Bake, s | Everything else, s | Microseconds a texel a sample | Pixel sha256 (first 12) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `1024-256s-4t` | 1024 x 1024 | 256 | 4 | 761,804 | 13.423 | 113.036 | 4.235 | 0.5796 | `d5e3085fc264` |
| `1024-64s-1t-again` | 1024 x 1024 | 64 | 1 | 761,804 | 13.423 | 119.033 | 4.399 | 2.4414 | `2208750428b5` |
| `1024-64s-1t` | 1024 x 1024 | 64 | 1 | 761,804 | 13.423 | 130.616 | 4.561 | 2.679 | `2208750428b5` |
| `1024-64s-2t` | 1024 x 1024 | 64 | 2 | 761,804 | 13.423 | 57.826 | 4.43 | 1.186 | `2208750428b5` |
| `1024-64s-4t-again` | 1024 x 1024 | 64 | 4 | 761,804 | 13.423 | 28.6 | 4.511 | 0.5866 | `2208750428b5` |
| `1024-64s-4t-dn` | 1024 x 1024 | 64, denoiser on | 4 | 761,804 | 13.423 | 29.16 | 4.626 | 0.5981 | `2208750428b5` |
| `1024-64s-4t` | 1024 x 1024 | 64 | 4 | 761,804 | 13.423 | 29.359 | 4.651 | 0.6022 | `2208750428b5` |
| `2048-256s-4t` | 2048 x 2048 | 256 | 4 | 3,314,181 | 30.165 | 474.886 | 9.267 | 0.5597 | `4d79e14903d7` |
| `2048-64s-4t-again` | 2048 x 2048 | 64 | 4 | 3,314,181 | 30.165 | 120.495 | 9.536 | 0.5681 | `73fd46ca60a0` |
| `2048-64s-4t` | 2048 x 2048 | 64 | 4 | 3,314,181 | 30.165 | 120.39 | 9.539 | 0.5676 | `73fd46ca60a0` |
| `512-1024s-4t` | 512 x 512 | 1024 | 4 | 183,456 | 4.181 | 123.669 | 2.999 | 0.6583 | `a36cfd96eb6d` |
| `512-256s-4t` | 512 x 512 | 256 | 4 | 183,456 | 4.181 | 31.197 | 3.024 | 0.6643 | `951b98dedcba` |
| `512-64s-2t` | 512 x 512 | 64 | 2 | 183,456 | 4.181 | 16.471 | 2.909 | 1.4028 | `9561ec9aa386` |
| `512-64s-4t` | 512 x 512 | 64 | 4 | 183,456 | 4.181 | 8.35 | 2.914 | 0.7112 | `9561ec9aa386` |

The law: 0.566 microseconds a covered texel a sample on 4 CPUs; the 9 bakes with every CPU lie within 26% of it.

## The files

Each file is made by its run's command and stays under `out/work/bake/`. None is committed. `repo.hostedFileMaxMb` is 10 (STATED).

| Run | File | Bytes | MB | Under the limit | sha256 |
| --- | --- | --- | --- | --- | --- |
| `1024-256s-4t` | `sun-1024-half-zip.exr` | 3,473,026 | 3.473 | yes | `387244bb3c515d40ad2eb008a0bf36b5a1f9acf25f332461c3abda729af50bd1` |
| `1024-256s-4t` | `sun-1024-half-dwaa.exr` | 980,835 | 0.981 | yes | `3cfe1961a49dea4d31a6ac99cbddbcfb340e4e8148762ab6f2ccd30bd841c2c9` |
| `1024-256s-4t` | `sun-1024-over-max-16bit.png` | 2,985,537 | 2.986 | yes | `471c2b8ac9b1a499fd01bf66202140a45dfb8fddf513b7764501da0ec76f780c` |
| `1024-256s-4t` | `sun-1024-over-max-8bit-lossless.webp` | 378,830 | 0.379 | yes | `4e0b61f10b07b7145da019cf8bffbdb29e7b2493a1800dbd73240ee9adba86d2` |
| `1024-64s-1t-again` | `sun-1024-half-zip.exr` | 3,305,785 | 3.306 | yes | `c756eba59647990938498a552500768544e96c01c30b73734f7a2e087afe1c68` |
| `1024-64s-1t-again` | `sun-1024-half-dwaa.exr` | 1,204,083 | 1.204 | yes | `96802bfad6e9e9435345e955917f30707245a75ad06df875cee4aae6b658642c` |
| `1024-64s-1t-again` | `sun-1024-over-max-16bit.png` | 2,741,577 | 2.742 | yes | `f1a850777b7ebd73654131a524c4c25cd36e104469269b9cac0905cb6db424fe` |
| `1024-64s-1t-again` | `sun-1024-over-max-8bit-lossless.webp` | 429,090 | 0.429 | yes | `f6fb4160f5c7c7961bafb06c99c47c7087e6a7840da0e79a81c08fe34373c97f` |
| `1024-64s-1t` | `sun-1024-half-zip.exr` | 3,305,785 | 3.306 | yes | `c756eba59647990938498a552500768544e96c01c30b73734f7a2e087afe1c68` |
| `1024-64s-1t` | `sun-1024-half-dwaa.exr` | 1,204,083 | 1.204 | yes | `96802bfad6e9e9435345e955917f30707245a75ad06df875cee4aae6b658642c` |
| `1024-64s-1t` | `sun-1024-over-max-16bit.png` | 2,741,577 | 2.742 | yes | `f1a850777b7ebd73654131a524c4c25cd36e104469269b9cac0905cb6db424fe` |
| `1024-64s-1t` | `sun-1024-over-max-8bit-lossless.webp` | 429,090 | 0.429 | yes | `f6fb4160f5c7c7961bafb06c99c47c7087e6a7840da0e79a81c08fe34373c97f` |
| `1024-64s-2t` | `sun-1024-half-zip.exr` | 3,305,785 | 3.306 | yes | `c756eba59647990938498a552500768544e96c01c30b73734f7a2e087afe1c68` |
| `1024-64s-2t` | `sun-1024-half-dwaa.exr` | 1,204,083 | 1.204 | yes | `96802bfad6e9e9435345e955917f30707245a75ad06df875cee4aae6b658642c` |
| `1024-64s-2t` | `sun-1024-over-max-16bit.png` | 2,741,577 | 2.742 | yes | `f1a850777b7ebd73654131a524c4c25cd36e104469269b9cac0905cb6db424fe` |
| `1024-64s-2t` | `sun-1024-over-max-8bit-lossless.webp` | 429,090 | 0.429 | yes | `f6fb4160f5c7c7961bafb06c99c47c7087e6a7840da0e79a81c08fe34373c97f` |
| `1024-64s-4t-again` | `sun-1024-half-zip.exr` | 3,305,785 | 3.306 | yes | `c756eba59647990938498a552500768544e96c01c30b73734f7a2e087afe1c68` |
| `1024-64s-4t-again` | `sun-1024-half-dwaa.exr` | 1,204,083 | 1.204 | yes | `96802bfad6e9e9435345e955917f30707245a75ad06df875cee4aae6b658642c` |
| `1024-64s-4t-again` | `sun-1024-over-max-16bit.png` | 2,741,577 | 2.742 | yes | `f1a850777b7ebd73654131a524c4c25cd36e104469269b9cac0905cb6db424fe` |
| `1024-64s-4t-again` | `sun-1024-over-max-8bit-lossless.webp` | 429,090 | 0.429 | yes | `f6fb4160f5c7c7961bafb06c99c47c7087e6a7840da0e79a81c08fe34373c97f` |
| `1024-64s-4t-dn` | `sun-1024-half-zip.exr` | 3,305,785 | 3.306 | yes | `c756eba59647990938498a552500768544e96c01c30b73734f7a2e087afe1c68` |
| `1024-64s-4t-dn` | `sun-1024-half-dwaa.exr` | 1,204,083 | 1.204 | yes | `96802bfad6e9e9435345e955917f30707245a75ad06df875cee4aae6b658642c` |
| `1024-64s-4t-dn` | `sun-1024-over-max-16bit.png` | 2,741,577 | 2.742 | yes | `f1a850777b7ebd73654131a524c4c25cd36e104469269b9cac0905cb6db424fe` |
| `1024-64s-4t-dn` | `sun-1024-over-max-8bit-lossless.webp` | 429,090 | 0.429 | yes | `f6fb4160f5c7c7961bafb06c99c47c7087e6a7840da0e79a81c08fe34373c97f` |
| `1024-64s-4t` | `sun-1024-half-zip.exr` | 3,305,785 | 3.306 | yes | `c756eba59647990938498a552500768544e96c01c30b73734f7a2e087afe1c68` |
| `1024-64s-4t` | `sun-1024-half-dwaa.exr` | 1,204,083 | 1.204 | yes | `96802bfad6e9e9435345e955917f30707245a75ad06df875cee4aae6b658642c` |
| `1024-64s-4t` | `sun-1024-over-max-16bit.png` | 2,741,577 | 2.742 | yes | `f1a850777b7ebd73654131a524c4c25cd36e104469269b9cac0905cb6db424fe` |
| `1024-64s-4t` | `sun-1024-over-max-8bit-lossless.webp` | 429,090 | 0.429 | yes | `f6fb4160f5c7c7961bafb06c99c47c7087e6a7840da0e79a81c08fe34373c97f` |
| `2048-256s-4t` | `sun-2048-half-zip.exr` | 13,748,335 | 13.748 | NO | `2b55b96beb608fe569b5afcb795ddfb0f43900d415391ed8c974bcf71792adb0` |
| `2048-256s-4t` | `sun-2048-half-dwaa.exr` | 2,976,450 | 2.976 | yes | `9a17c60175c4b4975df855b03e0bab3a793a2fa6cf34f8a5fb63115c9d73df46` |
| `2048-256s-4t` | `sun-2048-over-max-16bit.png` | 12,807,751 | 12.808 | NO | `810ebd37619d0c5e1b7c2dd6794b18ecd6b756aafa9bd399fdae21deba58c820` |
| `2048-256s-4t` | `sun-2048-over-max-8bit-lossless.webp` | 1,301,312 | 1.301 | yes | `5cf766465f525be18e39b58158383351aa776b96a273d31e7122b1fe6000ee84` |
| `2048-64s-4t-again` | `sun-2048-half-zip.exr` | 13,418,019 | 13.418 | NO | `0f94a4e81fa76feba65f358e34277bb9f7b9a1a85daa53574cbe627cf895b690` |
| `2048-64s-4t-again` | `sun-2048-half-dwaa.exr` | 4,086,883 | 4.087 | yes | `8fa50aee4f780981c1fa8d626b46b9f2a526931fea85e2707fd6f3fc19263920` |
| `2048-64s-4t-again` | `sun-2048-over-max-16bit.png` | 12,139,273 | 12.139 | NO | `ccc437aa630d5850a8b5f3ae621cbd66aea3be4be62b982879165bd4cab88315` |
| `2048-64s-4t-again` | `sun-2048-over-max-8bit-lossless.webp` | 1,654,246 | 1.654 | yes | `f2244af39825e115765eb64dab487ceb5fc20fe8d66a2506252e5a18b39790f0` |
| `2048-64s-4t` | `sun-2048-half-zip.exr` | 13,418,019 | 13.418 | NO | `0f94a4e81fa76feba65f358e34277bb9f7b9a1a85daa53574cbe627cf895b690` |
| `2048-64s-4t` | `sun-2048-half-dwaa.exr` | 4,086,883 | 4.087 | yes | `8fa50aee4f780981c1fa8d626b46b9f2a526931fea85e2707fd6f3fc19263920` |
| `2048-64s-4t` | `sun-2048-over-max-16bit.png` | 12,139,273 | 12.139 | NO | `ccc437aa630d5850a8b5f3ae621cbd66aea3be4be62b982879165bd4cab88315` |
| `2048-64s-4t` | `sun-2048-over-max-8bit-lossless.webp` | 1,654,246 | 1.654 | yes | `f2244af39825e115765eb64dab487ceb5fc20fe8d66a2506252e5a18b39790f0` |
| `512-1024s-4t` | `sun-512-half-zip.exr` | 972,867 | 0.973 | yes | `32a70838afb1949caef8c1194c902619160318c3aa0c7f6370367f9fa8f7daa8` |
| `512-1024s-4t` | `sun-512-half-dwaa.exr` | 369,617 | 0.37 | yes | `6d00f67d56ebf1e6ecad03428c0b804a7f953913c1ad91632f208a140065e5dd` |
| `512-1024s-4t` | `sun-512-over-max-16bit.png` | 686,023 | 0.686 | yes | `674d012b886e222e2f36b5676c8ea6bd39cdbe9c1e258ee5862bab2893eb7f3e` |
| `512-1024s-4t` | `sun-512-over-max-8bit-lossless.webp` | 91,844 | 0.092 | yes | `9ccd53be5df40ff6af3ebd7126750f0e367d1e0737f80bba304e3207318018b7` |
| `512-256s-4t` | `sun-512-half-zip.exr` | 947,377 | 0.947 | yes | `4d439e1f42b4d09fe55ab4b1fff9638dcb3930271516eaac349848f6cf12df97` |
| `512-256s-4t` | `sun-512-half-dwaa.exr` | 384,577 | 0.385 | yes | `8d0bcb67b813e056c4e00ed9f91652048af5256b71887c605c194cee426f2c3d` |
| `512-256s-4t` | `sun-512-over-max-16bit.png` | 657,571 | 0.658 | yes | `e919399e9f49cb5e4a023e4c29b2aa78c535fcb48fde99740c2914341b294bf9` |
| `512-256s-4t` | `sun-512-over-max-8bit-lossless.webp` | 95,650 | 0.096 | yes | `b6c791b5c841fbfee9b1e0ffcb675995962b5181da013a6b73ee31a35a4e5d16` |
| `512-64s-2t` | `sun-512-half-zip.exr` | 853,406 | 0.853 | yes | `0a696c6ce2efff0df2d36d3da019501802453dac522a6cf7f3fa6acaf9536eee` |
| `512-64s-2t` | `sun-512-half-dwaa.exr` | 412,904 | 0.413 | yes | `9e4b2c0103261e4aa2bd431ff46f5483f882d7d043990c2d1e2466063dfc1c1f` |
| `512-64s-2t` | `sun-512-over-max-16bit.png` | 553,955 | 0.554 | yes | `aab9c5f27008b4a379349d4c2fb46cd8ae48d153ed8a3426ce3fa6ab415bcc8e` |
| `512-64s-2t` | `sun-512-over-max-8bit-lossless.webp` | 98,420 | 0.098 | yes | `51d617bad883dc56705c9865ccf3f659441e8ee6bd8abb54afdd4480ef724aa6` |
| `512-64s-4t` | `sun-512-half-zip.exr` | 853,406 | 0.853 | yes | `0a696c6ce2efff0df2d36d3da019501802453dac522a6cf7f3fa6acaf9536eee` |
| `512-64s-4t` | `sun-512-half-dwaa.exr` | 412,904 | 0.413 | yes | `9e4b2c0103261e4aa2bd431ff46f5483f882d7d043990c2d1e2466063dfc1c1f` |
| `512-64s-4t` | `sun-512-over-max-16bit.png` | 553,955 | 0.554 | yes | `aab9c5f27008b4a379349d4c2fb46cd8ae48d153ed8a3426ce3fa6ab415bcc8e` |
| `512-64s-4t` | `sun-512-over-max-8bit-lossless.webp` | 98,420 | 0.098 | yes | `51d617bad883dc56705c9865ccf3f659441e8ee6bd8abb54afdd4480ef724aa6` |

## The commands

First `npm run build`, then `npm run still -- --pieces`. Blender 4.5.17 stands under `.tools/`, or `SWAMP_BLENDER` names it.

| Run | Command |
| --- | --- |
| `1024-256s-4t` | `node pipeline/blender/look/bake.mjs --size 1024 --samples 256 --threads 4` |
| `1024-64s-1t-again` | `node pipeline/blender/look/bake.mjs --size 1024 --samples 64 --threads 1 --mark again` |
| `1024-64s-1t` | `node pipeline/blender/look/bake.mjs --size 1024 --samples 64 --threads 1` |
| `1024-64s-2t` | `node pipeline/blender/look/bake.mjs --size 1024 --samples 64 --threads 2` |
| `1024-64s-4t-again` | `node pipeline/blender/look/bake.mjs --size 1024 --samples 64 --threads 4 --mark again` |
| `1024-64s-4t-dn` | `node pipeline/blender/look/bake.mjs --size 1024 --samples 64 --threads 4 --denoise` |
| `1024-64s-4t` | `node pipeline/blender/look/bake.mjs --size 1024 --samples 64 --threads 4` |
| `2048-256s-4t` | `node pipeline/blender/look/bake.mjs --size 2048 --samples 256 --threads 4` |
| `2048-64s-4t-again` | `node pipeline/blender/look/bake.mjs --size 2048 --samples 64 --threads 4 --mark again` |
| `2048-64s-4t` | `node pipeline/blender/look/bake.mjs --size 2048 --samples 64 --threads 4` |
| `512-1024s-4t` | `node pipeline/blender/look/bake.mjs --size 512 --samples 1024 --threads 4` |
| `512-256s-4t` | `node pipeline/blender/look/bake.mjs --size 512 --samples 256 --threads 4` |
| `512-64s-2t` | `node pipeline/blender/look/bake.mjs --size 512 --samples 64 --threads 2` |
| `512-64s-4t` | `node pipeline/blender/look/bake.mjs --size 512 --samples 64 --threads 4` |

## The same bytes

| Bakes of | Runs | Pixels the same | Files the same | Mesh the same |
| --- | --- | --- | --- | --- |
| 1024 x 1024, 64 samples | `1024-64s-1t-again`, `1024-64s-1t`, `1024-64s-2t`, `1024-64s-4t-again`, `1024-64s-4t-dn`, `1024-64s-4t` | yes | half-zip.exr: yes; half-dwaa.exr: yes; over-max-16bit.png: yes; over-max-8bit-lossless.webp: yes | yes |
| 2048 x 2048, 64 samples | `2048-64s-4t-again`, `2048-64s-4t` | yes | half-zip.exr: yes; half-dwaa.exr: yes; over-max-16bit.png: yes; over-max-8bit-lossless.webp: yes | yes |
| 512 x 512, 64 samples | `512-64s-2t`, `512-64s-4t` | yes | half-zip.exr: yes; half-dwaa.exr: yes; over-max-16bit.png: yes; over-max-8bit-lossless.webp: yes | yes |

## Held against each other, by code

The second file against the first: the largest difference, the root mean square of the difference over the mean of the lit values, the same in the dark (lit values under 0.01), and how many distinct values the dark holds in each.

| Pair | Largest difference | RMS over the mean of the lit | RMS over the mean, in the dark | Distinct values in the dark, first | second |
| --- | --- | --- | --- | --- | --- |
| 512: 64 samples against 1024 | 0.0456 | 9.56% | 105.90% | 8,478 | 9,087 |
| 512: 256 samples against 1024 | 0.0259 | 5.06% | 53.30% | 8,478 | 8,770 |
| 512 at 1024 samples: OpenEXR DWAA against ZIP | 0.0144 | 2.65% | 14.40% | 8,478 | 4,775 |
| 512 at 1024 samples: PNG 16-bit against OpenEXR ZIP | 0.000124 | 0.06% | 0.19% | 8,478 | 2,038 |
| 512 at 1024 samples: WebP 8-bit against OpenEXR ZIP | 0.000743 | 1.21% | 37.84% | 8,478 | 9 |
| 1024: 64 samples against 256 | 0.0461 | 4.34% | 84.30% | 8,479 | 9,282 |
| 1024 at 256 samples: OpenEXR DWAA against ZIP | 0.0145 | 1.36% | 10.57% | 8,479 | 4,759 |
| 1024 at 256 samples: PNG 16-bit against OpenEXR ZIP | 0.000124 | 0.05% | 0.13% | 8,479 | 2,032 |
| 1024 at 256 samples: WebP 8-bit against OpenEXR ZIP | 0.000749 | 0.79% | 31.01% | 8,479 | 9 |
| 2048: 64 samples against 256 | 0.0447 | 3.16% | 81.21% | 8,479 | 9,478 |
| 2048 at 256 samples: OpenEXR DWAA against ZIP | 0.0132 | 0.93% | 9.98% | 8,479 | 4,801 |
| 2048 at 256 samples: PNG 16-bit against OpenEXR ZIP | 0.000124 | 0.05% | 0.13% | 8,479 | 2,024 |
| 2048 at 256 samples: WebP 8-bit against OpenEXR ZIP | 0.000756 | 0.75% | 30.81% | 8,479 | 9 |

## KTX2

No tool for KTX2 is on this machine (toktx, ktx, basisu: none on the path), and none was installed. kit/06-ASSETS.md, line 142, names the format, "KTX2 (Basis) where the workspace can make and read it, with PNG or WebP as the fallback, logged", and names no tool for it.

## The first estimate for the whole world

- Counted, by code from world/layout.json (MEASURED from STATED sizes, themselves ESTIMATED or CHOSEN in the layout): every solid that is not water, not a void and does not move; a box by its six faces, a cylinder by its side and two ends; of a floor, a ceiling and a wall only the largest face (the top, the underside, the inner face). Outside (areas 1, 2, 2a, 3, 4): 6,066 m2 (8,917 m2 with every face). Inside (areas 5, 6, 7, 7a, 8): 1,642 m2 (3,320 m2 with every face). Area 9, the escape, adds 0 m2 of its own; its light, dusk, falls on the outside areas again.
- Of the outside figure, 2,391 m2 lies wholly under the water's surface (the bed): it is counted, and whether the bed takes baked light at all is the builder's to say. 2,997 m2 is the trunks, each counted as a cylinder of the width the layout gives at the water line; the layout's own notes say a trunk narrows above its buttress, so the trunks are counted high.
- Left out, by rule: water (12 solids; drawn each frame), voids (7; holes), and what moves (28 solids, 389 m2; a thing that moves cannot keep a light baked where it stood).
- The layout does not give: the canopy, leaves, vines, moss, small trunks and roots beyond the few it names; the relief of any surface (a carved head is a box); the banks and the far trees beyond the areas' bounds; which faces are hidden against each other; small props. All of that is UNKNOWN from the layout.
- ASSUMED for the growth outside, as an upper figure: one heavy test scene's worth (3,439 m2 of surfaces and 110,000 leaves, MEASURED on its pieces) over each of the 5 outside areas, so 17,193 m2 and 550,000 leaves more in each outside group; its trunks are then counted beside the layout's own. The outside areas cover 2,107 m2 of plan and the test scene's pieces stand on 10,585 m2 (the box, in plan, round the places of its pieces). Each figure below is given twice: with that growth, and for the layout's surfaces alone.
- The law of time (MEASURED, 4 CPUs, 9 bakes): 0.566 microseconds a covered texel a sample; the bakes lie within 26% of it (by atlas: 512 squared 0.66 to 0.71, 1024 squared 0.58 to 0.60, 2048 squared 0.56 to 0.57). ASSUMED: the other three groups and the world's own surfaces cost the same a texel a sample as the sun on the test scene. That is UNKNOWN until one of each is baked: a sky lights every texel and a room bounces more.
- The density: the kit names none for baked light (UNKNOWN there). Two are taken, 16 and 32 texels a metre, both ASSUMED, for two reasons. They lie beside the densities MEASURED on the test scene (4.181 texels a metre at 512 squared, 13.423 texels a metre at 1024 squared, 30.165 texels a metre at 2048 squared), so the law of time is used where it was measured. And the edge of a shadow of a sun 0.53 degrees wide is as wide as 0.9% of the way from the thing that throws it: a texel of 3.1 cm holds the edge of a shadow thrown from 3.4 m off or more, a texel of 6.3 cm from 6.8 m or more; a nearer shadow comes out softer than the sun makes it. Which of the two the look needs is for the look sample of Phase 3 to show, beside its picture.
- At 16 texels a metre (ASSUMED; a texel of 6.3 cm): sun 6.5 million texels, sky 6.5 million texels, openings 0.4 million texels, dusk 6.5 million texels; 19.9 million in all (5.1 million from the layout's own surfaces alone).
  - Hours on one 4-CPU machine, all four groups: 0.2 at 64 samples (0.05 for the layout's surfaces alone); 0.8 at 256 samples (0.2 for the layout's surfaces alone).
  - Files: 7 atlases of 2048 x 2048 (sun 2, sky 2, openings 1, dusk 2; 4 for the layout's surfaces alone), filled as the measured atlas was (79%). Megabytes in all, and each file, at the measured bytes a texel of 2048-256s-4t: half-zip.exr 96 MB (55 MB for the layout alone; 13.7 MB a file, OVER repo.hostedFileMaxMb: split into four of half the side); half-dwaa.exr 21 MB (12 MB for the layout alone; 3 MB a file); over-max-16bit.png 90 MB (51 MB for the layout alone; 12.8 MB a file, OVER repo.hostedFileMaxMb: split into four of half the side); over-max-8bit-lossless.webp 9 MB (5 MB for the layout alone; 1.3 MB a file). ASSUMED: the other groups pack as the sun does; a sky lights every texel and will pack worse. Which atlases the first load holds is UNKNOWN: the estimate does not split a group by area, so nothing is held against firstLoadMb.
  - Held against the budgets (STATED in the config): budgets.site.totalMb 400, largestFileMb 10, firstLoadMb 25; budgets.rough.textureMb 256. In the card's memory, as 16-bit float RGBA with no smaller copies (ASSUMED, 8 bytes a texel): 235 MB for the four groups (134 MB for the layout alone); the smaller set of the rough tier, at half the side, a quarter of that.
- At 32 texels a metre (ASSUMED; a texel of 3.1 cm): sun 24.4 million texels, sky 24.4 million texels, openings 1.7 million texels, dusk 24.4 million texels; 74.8 million in all (20.3 million from the layout's own surfaces alone).
  - Hours on one 4-CPU machine, all four groups: 0.75 at 64 samples (0.2 for the layout's surfaces alone); 3.01 at 256 samples (0.82 for the layout's surfaces alone).
  - Files: 25 atlases of 2048 x 2048 (sun 8, sky 8, openings 1, dusk 8; 7 for the layout's surfaces alone), filled as the measured atlas was (79%). Megabytes in all, and each file, at the measured bytes a texel of 2048-256s-4t: half-zip.exr 344 MB (96 MB for the layout alone; 13.7 MB a file, OVER repo.hostedFileMaxMb: split into four of half the side); half-dwaa.exr 74 MB (21 MB for the layout alone; 3 MB a file); over-max-16bit.png 320 MB (90 MB for the layout alone; 12.8 MB a file, OVER repo.hostedFileMaxMb: split into four of half the side); over-max-8bit-lossless.webp 33 MB (9 MB for the layout alone; 1.3 MB a file). ASSUMED: the other groups pack as the sun does; a sky lights every texel and will pack worse. Which atlases the first load holds is UNKNOWN: the estimate does not split a group by area, so nothing is held against firstLoadMb.
  - Held against the budgets (STATED in the config): budgets.site.totalMb 400, largestFileMb 10, firstLoadMb 25; budgets.rough.textureMb 256. In the card's memory, as 16-bit float RGBA with no smaller copies (ASSUMED, 8 bytes a texel): 839 MB for the four groups (235 MB for the layout alone); the smaller set of the rough tier, at half the side, a quarter of that.
- quality.measures.texelsPerPixelMin (1 texel a pixel) is a measure of surface texture. Read as a light map's density it would ask 1,177 texels a metre on the deck under the eye and 8.4 billion texels for the sun group alone: the kit names no density for baked light, and this estimate does not take that one.
