# Phase 10 interface review

Chrome, 2026-12-16. The screenshots below are from the implementation. The [earlier design study](../directions/index.html) shows the previous interface and static proposals.

## Reproduce the flow

1. Open the default view and select 서로마 제국 멸망. The event comparison has two columns. 한성 함락 is dated 475 and 서로마 제국 멸망 is dated 476.
2. Search for 신라 and select 신라의 삼국 통일. The year switches to 676, the globe moves to 기벌포 and the event detail uses the panel width. The related list has one populated region.
3. Open 학설 비교 and choose 예성강~안변. The pin disappears while comparing the boundaries. Return to 사건 to restore the pin. Switching tabs keeps the camera position.
4. On a phone, collapse and reopen the panel. Check selection and keyboard focus. Select a country by search, close its details and confirm that focus returns to search.

| East and West                              | Single region                                    |
| ------------------------------------------ | ------------------------------------------------ |
| ![Comparison around 476](1280x800west.jpg) | ![676 with full-width detail](1366x800event.jpg) |

| Mobile event                        | Mobile theory comparison                      |
| ----------------------------------- | --------------------------------------------- |
| ![Pin and detail](360x740event.jpg) | ![Unobstructed boundary](360x740boundary.jpg) |

## Limits

The test used Chrome desktop and emulated touch viewports with software WebGL. Automated axe checks covered home, search, event, country and year input. They do not establish accessibility conformance. Physical devices, screen readers and the participant study remain untested.
