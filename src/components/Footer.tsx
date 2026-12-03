import { useI18n } from "../i18n";

/** 푸터 — 출처 고지·면책·공식 지도 외부 링크 (REQ-COMMON-7, 헌법 제5조) */
export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="mx-auto max-w-5xl px-4 pb-10 pt-8 text-xs leading-relaxed text-muted-foreground">
      <p>{t("footer.source")}</p>
      <p className="mt-1">
        <a
          className="underline"
          href="https://www.its.ulsan.kr/route/route.do"
          target="_blank"
          rel="noreferrer"
        >
          {t("footer.map.link")}
        </a>
        {" · "}
        <a
          className="underline"
          href="https://github.com/unistbusinfo/unistbusinfo.github.io"
          target="_blank"
          rel="noreferrer"
        >
          {t("footer.github")}
        </a>
      </p>
      <p className="mt-1">{t("footer.made")}</p>
    </footer>
  );
}
