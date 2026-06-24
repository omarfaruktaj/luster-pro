"use client";

import { useEffect, useState } from "react";

interface InjectedScript {
  id: string;
  name: string;
  type: string;
  position: string;
  code: string;
}

/**
 * Loads admin-approved custom scripts (GTM, GA4, Meta Pixel, etc.)
 * and injects them into the DOM at the configured position.
 * Only enabled scripts from the DB are injected.
 */
export function CustomScriptsLoader() {
  const [scripts, setScripts] = useState<InjectedScript[]>([]);

  useEffect(() => {
    let mounted = true;
    fetch("/api/custom-scripts?XTransformPort=3000", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (mounted && data.scripts) {
          setScripts(data.scripts);
          injectScripts(data.scripts);
        }
      })
      .catch((err) => { console.warn("[CustomScripts] failed to load:", err); });
    return () => { mounted = false; };
  }, []);

  return null;
}

function injectScripts(scripts: InjectedScript[]) {
  scripts.forEach((s) => {
    try {
      // Create a container to parse the code and extract script tags
      const container = document.createElement("div");
      container.innerHTML = s.code;

      // If the code contains <script> tags, re-create them (inline scripts don't execute via innerHTML)
      const scriptTags = container.querySelectorAll("script");
      if (scriptTags.length > 0) {
        scriptTags.forEach((oldScript) => {
          const newScript = document.createElement("script");
          // Copy attributes (src, async, etc.)
          Array.from(oldScript.attributes).forEach((attr) => newScript.setAttribute(attr.name, attr.value));
          // Copy inline content
          if (oldScript.textContent) newScript.textContent = oldScript.textContent;
          // Place at the right position
          placeScript(newScript, s.position);
          oldScript.remove();
        });
        // Inject any remaining non-script HTML (noscript tags, etc.)
        if (container.innerHTML.trim()) {
          placeHtml(container, s.position);
        }
      } else {
        // Pure HTML (noscript, meta, etc.) — inject as-is
        placeHtml(container, s.position);
      }
    } catch (e) {
      console.warn(`[CustomScripts] Failed to inject "${s.name}":`, e);
    }
  });
}

function placeScript(script: HTMLScriptElement, position: string) {
  if (position === "head") document.head.appendChild(script);
  else if (position === "body-start") document.body.insertBefore(script, document.body.firstChild);
  else document.body.appendChild(script);
}

function placeHtml(container: HTMLDivElement, position: string) {
  const fragment = document.createDocumentFragment();
  while (container.firstChild) fragment.appendChild(container.firstChild);
  if (position === "head") document.head.appendChild(fragment);
  else if (position === "body-start") document.body.insertBefore(fragment, document.body.firstChild);
  else document.body.appendChild(fragment);
}
