"""Exercise the final organic chemistry labs through the rendered bench."""

import re

from browserLab18To21 import button, expect, main, number_reading, progress, restored


def esterification(page):
    values = []
    for stage in range(2):
        button(page, "Pour")
        progress(page, 1 + 2 * stage, 4)
        button(page, "Start Water Bath")
        expect(page.get_by_text("The amount has settled.", exact=False)).to_be_visible()
        expect(page.get_by_role("button", name="Record Reading", exact=True)).to_be_disabled()
        button(page, "Switch Off Water Bath")
        if stage == 1:
            restored(page)
            expect(page.get_by_role("button", name="Start Water Bath", exact=True)).to_be_visible()
        values.append(number_reading(
            page, "Ethyl Acetate Amount (mmol)",
            re.compile(r"Estimated ethyl acetate: ([\d.]+) mmol"),
        ))
        if stage == 0:
            progress(page, 2, 4)
    assert 0 < values[1] < values[0], values
    return 4, "Ethyl Acetate Before and After Adding Water"


if __name__ == "__main__":
    main({23: "exp-esterification-023"}, {23: esterification})
