import { useI18n } from "../i18n";

/** 푸터 — 계승 관계·출처 고지·면책·공식 지도 외부 링크 (REQ-COMMON-7, 002 C2) */
export function Footer() {
  const { t, lang } = useI18n();
  return (
    <footer className="w-full mx-auto max-w-5xl px-4 pb-10 pt-8 text-xs leading-relaxed text-muted-foreground">
      {lang === "ko" ? (
        <p>
          이 서비스는{" "}
          <a className="underline" href="https://github.com/Raon1123" target="_blank" rel="noreferrer">
            안윤표
          </a>
          님을 포함한 여러{" "}
          <a className="underline" href="https://www.instagram.com/hexa.unist" target="_blank" rel="noreferrer">
            헥사
          </a>{" "}
          부원들이 관리하던{" "}
          <a className="underline" href="https://bus.hexa.pro" target="_blank" rel="noreferrer">
            Bus HeXA
          </a>
          를 계승한 서비스이며, 현재는{" "}
          <a className="underline" href="https://github.com/01Joseph-Hwang10" target="_blank" rel="noreferrer">
            황현규
          </a>
          가 관리하고 있습니다.
        </p>
      ) : (
        <p>
          A successor to{" "}
          <a className="underline" href="https://bus.hexa.pro" target="_blank" rel="noreferrer">
            Bus HeXA
          </a>{" "}
          (maintained by{" "}
          <a className="underline" href="https://github.com/Raon1123" target="_blank" rel="noreferrer">
            Ahn Yoon-pyo
          </a>{" "}
          and other{" "}
          <a className="underline" href="https://www.instagram.com/hexa.unist" target="_blank" rel="noreferrer">
            HeXA
          </a>{" "}
          members), now maintained by{" "}
          <a className="underline" href="https://github.com/01Joseph-Hwang10" target="_blank" rel="noreferrer">
            Hwang Hyeon-gyu
          </a>
          .
        </p>
      )}
      <p className="mt-1">{t("footer.source")}</p>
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
    </footer>
  );
}
