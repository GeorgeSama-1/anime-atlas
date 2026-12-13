import { describe, expect, it } from "vitest";
import {
  localizeCast,
  localizeDbHonor,
  localizeEventText,
  localizePeople,
} from "@/app/anime/people-i18n";
import { localizeStudio } from "@/app/anime/studio-names";
import { ANIME_ERAS, getEraSeal } from "@/app/anime/era-meta";
import { STORY_CHRONICLES, getStorySeal } from "@/app/anime/story-chronicles";

const CJK_RE = /[\u4e00-\u9fff]/;

describe("Anime Atlas trilingual localization", () => {
  it("resolves Japanese studio names back to Chinese, Japanese, and English", () => {
    expect(localizeStudio("東映アニメーション", "zh")).toBe("东映动画");
    expect(localizeStudio("東映アニメーション", "ja")).toBe("東映アニメーション");
    expect(localizeStudio("東映アニメーション", "en")).toBe("Toei Animation");

    expect(localizeStudio("京都アニメーション", "zh")).toBe("京都动画");
    expect(localizeStudio("京都アニメーション", "en")).toBe("Kyoto Animation");

    expect(localizeStudio("神風動画", "zh")).toBe("神风动画");
    expect(localizeStudio("神風動画", "en")).toBe("Kamikaze Douga");
  });

  it("localizes directors, authors, composers, and cast cleanly without leaking Chinese into en/ja", () => {
    expect(localizePeople("宫崎骏", "zh")).toBe("宫崎骏");
    expect(localizePeople("宫崎骏", "ja")).toBe("宮崎駿");
    expect(localizePeople("宫崎骏", "en")).toBe("Hayao Miyazaki");

    expect(localizePeople("久石让 / 泽野弘之", "ja")).toBe("久石譲 / 澤野弘之");
    expect(localizePeople("久石让 / 泽野弘之", "en")).toBe("Joe Hisaishi / Hiroyuki Sawano");

    // Strips corrupted Bangumi infobox artifacts
    expect(localizePeople("|别名={", "zh")).toBe("");
    expect(localizeCast(["|别名={", "花泽香菜", "神谷浩史"], "en")).toEqual([
      "Kana Hanazawa",
      "Hiroshi Kamiya",
    ]);
    expect(localizeCast(["|别名={", "花泽香菜", "神谷浩史"], "ja")).toEqual([
      "花澤香菜",
      "神谷浩史",
    ]);
  });

  it("translates Douban honor strings into Japanese and English with zero leaked Chinese", () => {
    const samples = [
      "豆瓣电影前250 第5名",
      "高分吉卜力电影榜 第9名",
      "豆瓣高分日本番剧榜 第12名",
      "2017评分最高动画剧集 第5名",
      "第35届日本电影学院奖获奖名单 第2名",
    ];
    for (const s of samples) {
      const en = localizeDbHonor(s, "en");
      const ja = localizeDbHonor(s, "ja");
      expect(CJK_RE.test(en)).toBe(false);
      expect(ja).not.toContain("豆瓣");
      expect(ja).not.toContain("动画");
    }
  });

  it("cleans embedded CJK director and studio fragments from English event copy", () => {
    expect(
      localizeEventText(
        "1931年上映",
        "1931年公開",
        "1931-01-01 animated film (dir. 山本早苗).",
        "en",
      ),
    ).toBe("1931-01-01 animated film (dir. Sanae Yamamoto).");

    const enWithStudio = localizeEventText(
      "2010年首播",
      "2010年放送",
      "2010-10-04 TV anime by 京都アニメーション.",
      "en",
    );
    expect(enWithStudio).toBe("2010-10-04 TV anime by Kyoto Animation.");
    expect(CJK_RE.test(enWithStudio)).toBe(false);
  });

  it("provides non-Chinese English monograms and Shinjitai Japanese seals for eras and stories", () => {
    for (const era of ANIME_ERAS) {
      expect(CJK_RE.test(getEraSeal(era, "en"))).toBe(false);
      expect(getEraSeal(era, "ja")).not.toBe("纪");
    }
    for (const story of STORY_CHRONICLES) {
      expect(CJK_RE.test(getStorySeal(story, "en"))).toBe(false);
    }
  });
});
