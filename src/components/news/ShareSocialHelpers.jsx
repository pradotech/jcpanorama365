import { Link2, FileText, Check } from 'lucide-react';
import { cleanPlainText } from '../../lib/stringUtils';
import { getArticleImages } from '../../lib/imageUtils';

export function FacebookIcon({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

export function InstagramIcon({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.449-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  );
}

export function FacebookDropdownMenu({
  isOpen,
  onClose,
  onSelectLink,
  onSelectFullText,
  onCopyFullText,
  sharingFb,
  copiedType,
  align = 'right',
  direction = 'down',
}) {
  if (!isOpen) return null;

  return (
    <div
      className={`absolute ${align === 'right' ? 'right-0' : 'left-0 sm:left-auto sm:right-0'} ${
        direction === 'up' ? 'bottom-full mb-2' : 'top-full mt-2'
      } w-72 sm:w-80 max-w-[calc(100vw-24px)] bg-white rounded-2xl shadow-2xl border border-navy-100 p-2 z-50 text-left`}
      style={{ filter: 'drop-shadow(0 10px 25px rgba(0,0,0,0.12))' }}
    >
      <div className="px-3 py-2 border-b border-navy-50 flex items-center justify-between">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-navy-400">
          Facebook
        </span>
        <span className="text-[10px] text-navy-400 font-medium">Escolha uma opção</span>
      </div>

      <div className="py-1 space-y-1">
        {/* Opção 1: Link padrão (como já era) */}
        <button
          type="button"
          onClick={() => {
            onClose();
            onSelectLink();
          }}
          className="w-full text-left p-2.5 rounded-xl hover:bg-blue-50/80 active:bg-blue-100 transition-colors flex items-start gap-3 group cursor-pointer"
        >
          <div className="w-8 h-8 rounded-xl bg-[#1877F2] text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
            <Link2 size={16} />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-xs font-bold text-navy-950 group-hover:text-[#1877F2] leading-tight block">
              Compartilhar Link (Padrão)
            </span>
            <p className="text-[11px] text-navy-500 leading-snug mt-0.5 whitespace-normal">
              Abre o Facebook com a foto, título e link da matéria.
            </p>
          </div>
        </button>

        {/* Opção 2: Notícia completa (foto + todo o texto) */}
        <button
          type="button"
          onClick={() => {
            onClose();
            onSelectFullText();
          }}
          disabled={!!sharingFb}
          className="w-full text-left p-2.5 rounded-xl hover:bg-blue-50/80 active:bg-blue-100 transition-colors flex items-start gap-3 group cursor-pointer"
        >
          <div className="w-8 h-8 rounded-xl bg-blue-700 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
            <FacebookIcon className="w-4 h-4 fill-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-bold text-navy-950 group-hover:text-blue-700 leading-tight">
                Notícia Completa (Foto + Texto)
              </span>
              {copiedType === 'fb-full' && (
                <span className="text-[10px] font-bold text-blue-700 bg-blue-100 px-1.5 py-0.5 rounded-md shrink-0">
                  Copiado!
                </span>
              )}
            </div>
            <p className="text-[11px] text-navy-500 leading-snug mt-0.5 whitespace-normal">
              Envia a foto e copia todo o texto da notícia para colar na postagem do Facebook.
            </p>
          </div>
        </button>

        {/* Opção 3: Apenas Copiar Texto Completo */}
        <button
          type="button"
          onClick={() => {
            onClose();
            onCopyFullText();
          }}
          className="w-full text-left p-2.5 rounded-xl hover:bg-navy-50 active:bg-navy-100 transition-colors flex items-start gap-3 group cursor-pointer border-t border-navy-50"
        >
          <div className="w-8 h-8 rounded-xl bg-navy-100 text-navy-700 flex items-center justify-center shrink-0 mt-0.5">
            {copiedType === 'fb-copy' ? <Check size={16} className="text-emerald-600" /> : <FileText size={16} />}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-bold text-navy-950 group-hover:text-accent-600 leading-tight">
                Apenas Copiar Texto Completo
              </span>
              {copiedType === 'fb-copy' && (
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded-md shrink-0">
                  Copiado!
                </span>
              )}
            </div>
            <p className="text-[11px] text-navy-500 leading-snug mt-0.5 whitespace-normal">
              Copia título, subtítulo e todo o texto sem abrir outra janela.
            </p>
          </div>
        </button>
      </div>
    </div>
  );
}

export function InstagramDropdownMenu({
  isOpen,
  onClose,
  onSelectStories,
  onSelectFeed,
  onCopyCaption,
  sharingInsta,
  copiedType,
  align = 'right',
  direction = 'down',
}) {
  if (!isOpen) return null;

  return (
    <div
      className={`absolute ${align === 'right' ? 'right-0' : 'left-0 sm:left-auto sm:right-0'} ${
        direction === 'up' ? 'bottom-full mb-2' : 'top-full mt-2'
      } w-72 sm:w-80 max-w-[calc(100vw-24px)] bg-white rounded-2xl shadow-2xl border border-navy-100 p-2 z-50 text-left`}
      style={{ filter: 'drop-shadow(0 10px 25px rgba(0,0,0,0.12))' }}
    >
      <div className="px-3 py-2 border-b border-navy-50 flex items-center justify-between">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-navy-400">
          Instagram
        </span>
        <span className="text-[10px] text-navy-400 font-medium">Escolha uma opção</span>
      </div>

      <div className="py-1 space-y-1">
        {/* Opção 1: Stories */}
        <button
          type="button"
          onClick={() => {
            onClose();
            onSelectStories();
          }}
          disabled={!!sharingInsta}
          className="w-full text-left p-2.5 rounded-xl hover:bg-purple-50/80 active:bg-purple-100 transition-colors flex items-start gap-3 group cursor-pointer"
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#FD1D1D] to-[#833AB4] text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
            <Link2 size={16} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-bold text-navy-950 group-hover:text-purple-700 leading-tight">
                Stories (com Link 🔗)
              </span>
              {copiedType === 'stories' && (
                <span className="text-[10px] font-bold text-purple-700 bg-purple-100 px-1.5 py-0.5 rounded-md shrink-0">
                  Copiado!
                </span>
              )}
            </div>
            <p className="text-[11px] text-navy-500 leading-snug mt-0.5 whitespace-normal">
              Envia a foto e copia o link da matéria para colar na figurinha de Link dos Stories.
            </p>
          </div>
        </button>

        {/* Opção 2: Feed / Post */}
        <button
          type="button"
          onClick={() => {
            onClose();
            onSelectFeed();
          }}
          disabled={!!sharingInsta}
          className="w-full text-left p-2.5 rounded-xl hover:bg-pink-50/80 active:bg-pink-100 transition-colors flex items-start gap-3 group cursor-pointer"
        >
          <div className="w-8 h-8 rounded-xl bg-[#E1306C] text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
            <InstagramIcon className="w-4 h-4 fill-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-bold text-navy-950 group-hover:text-pink-700 leading-tight">
                Post no Feed (com Legenda)
              </span>
              {copiedType === 'insta' && (
                <span className="text-[10px] font-bold text-pink-700 bg-pink-100 px-1.5 py-0.5 rounded-md shrink-0">
                  Copiado!
                </span>
              )}
            </div>
            <p className="text-[11px] text-navy-500 leading-snug mt-0.5 whitespace-normal">
              Envia a foto e copia a notícia completa com chamada para o link da bio.
            </p>
          </div>
        </button>

        {/* Opção 3: Apenas Copiar Legenda */}
        <button
          type="button"
          onClick={() => {
            onClose();
            onCopyCaption();
          }}
          className="w-full text-left p-2.5 rounded-xl hover:bg-navy-50 active:bg-navy-100 transition-colors flex items-start gap-3 group cursor-pointer border-t border-navy-50"
        >
          <div className="w-8 h-8 rounded-xl bg-navy-100 text-navy-700 flex items-center justify-center shrink-0 mt-0.5">
            {copiedType === 'caption' ? <Check size={16} className="text-emerald-600" /> : <FileText size={16} />}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-bold text-navy-950 group-hover:text-accent-600 leading-tight">
                Apenas Copiar Legenda
              </span>
              {copiedType === 'caption' && (
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded-md shrink-0">
                  Copiada!
                </span>
              )}
            </div>
            <p className="text-[11px] text-navy-500 leading-snug mt-0.5 whitespace-normal">
              Copia a notícia completa para a área de transferência sem abrir o app.
            </p>
          </div>
        </button>
      </div>
    </div>
  );
}

export async function copyToClipboard(text) {
  if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      console.warn('Clipboard API falhou, tentando fallback', err);
    }
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '0';
    textarea.style.width = '2em';
    textarea.style.height = '2em';
    textarea.style.padding = '0';
    textarea.style.border = 'none';
    textarea.style.outline = 'none';
    textarea.style.boxShadow = 'none';
    textarea.style.background = 'transparent';
    textarea.style.opacity = '0.01';
    textarea.style.fontSize = '16px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const successful = document.execCommand('copy');
    document.body.removeChild(textarea);
    return successful;
  } catch (e) {
    return false;
  }
}

export function getArticlePublicUrl(article) {
  if (!article?.slug || typeof window === 'undefined') return '';
  return `${window.location.origin}/noticia/${article.slug}`;
}

export function shareArticleOnFacebook(article) {
  const url = getArticlePublicUrl(article);
  if (!url) return;
  const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
  window.open(fbUrl, '_blank', 'noopener,noreferrer,width=600,height=500');
}

export function getArticleFacebookText(article, columnistName = '') {
  if (!article) return '';
  const cleanTitle = cleanPlainText(article.title);
  const cleanSubtitle = cleanPlainText(article.subtitle || '');
  const cleanContent = formatContentForCaption(article.content);
  const url = getArticlePublicUrl(article);

  const parts = [cleanTitle];
  if (columnistName) {
    parts.push(`Colunista: ${cleanPlainText(columnistName)}`);
  }
  if (cleanSubtitle) {
    parts.push(cleanSubtitle);
  }
  if (cleanContent) {
    parts.push(cleanContent);
  }
  if (url) {
    parts.push(`Leia no portal: ${url}`);
  }

  return parts.join('\n\n');
}

async function fetchImageAsFile(imageUrl, index = 0, slug = 'noticia-jc') {
  if (!imageUrl) return null;
  const isDataOrSameOrigin =
    imageUrl.startsWith('data:') ||
    imageUrl.startsWith('blob:') ||
    (typeof window !== 'undefined' && imageUrl.startsWith(window.location.origin));

  let response;
  try {
    response = await fetch(imageUrl, isDataOrSameOrigin ? undefined : { mode: 'cors' });
  } catch (err) {
    if (!isDataOrSameOrigin) {
      response = await fetch(imageUrl);
    } else {
      throw err;
    }
  }

  if (!response.ok) return null;
  const blob = await response.blob();
  const mimeType = blob.type && blob.type.startsWith('image/') ? blob.type : 'image/jpeg';
  const extension = mimeType.includes('png') ? 'png' : mimeType.includes('webp') ? 'webp' : 'jpg';
  const suffix = index > 0 ? `-${index + 1}` : '';
  return new File([blob], `${slug}${suffix}.${extension}`, { type: mimeType });
}

export async function downloadImageFile(imageUrl, filename = 'noticia-jc.jpg') {
  if (!imageUrl) return false;
  try {
    const file = await fetchImageAsFile(imageUrl, 0, filename.replace(/\.[^.]+$/, ''));
    if (file) {
      const objectUrl = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = file.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
      return true;
    }
  } catch (err) {
    console.warn('Falha ao baixar imagem via blob, abrindo em nova aba:', err);
  }
  window.open(imageUrl, '_blank', 'noopener,noreferrer');
  return false;
}

export async function copyImageToClipboard(imageUrl) {
  if (
    !imageUrl ||
    typeof navigator === 'undefined' ||
    !navigator.clipboard ||
    !navigator.clipboard.write ||
    typeof ClipboardItem === 'undefined'
  ) {
    return false;
  }

  try {
    const file = await fetchImageAsFile(imageUrl);
    if (!file) return false;

    let pngBlob = file;
    if (file.type !== 'image/png') {
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement('canvas');
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(bitmap, 0, 0);
      pngBlob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (bitmap.close) bitmap.close();
    }

    if (!pngBlob) return false;
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })]);
    return true;
  } catch (err) {
    console.warn('Falha ao copiar imagem para área de transferência:', err);
    return false;
  }
}

export async function shareArticleFullOnFacebook({ article, columnistName = '', onStart, onFinish }) {
  if (!article) return null;
  const fullText = getArticleFacebookText(article, columnistName);
  const cleanTitle = cleanPlainText(article.title);
  const rawImages = getArticleImages(article);
  const images =
    rawImages && rawImages.length > 0
      ? rawImages
      : article.image_url
        ? [article.image_url]
        : [];

  await copyToClipboard(fullText);

  const isMobileDevice =
    typeof navigator !== 'undefined' &&
    (/iPhone|iPad|iPod|Android/i.test(navigator.userAgent) ||
      (navigator.maxTouchPoints > 1 && /Macintosh/i.test(navigator.userAgent)));

  // Apenas no celular (Web Share API com arquivos): envia a(s) foto(s) da matéria + todo o texto junto
  // No Desktop (incluindo Safari no macOS), segue para o fluxo manual pois o Share Sheet do sistema não possui app do Facebook
  if (isMobileDevice && images.length > 0 && typeof navigator !== 'undefined' && navigator.share) {
    try {
      if (onStart) onStart();
      const fetchedFiles = (
        await Promise.all(
          images.map((imgUrl, idx) =>
            fetchImageAsFile(imgUrl, idx, article.slug || 'noticia-jc').catch(() => null)
          )
        )
      ).filter(Boolean);

      if (fetchedFiles.length > 0 && navigator.canShare) {
        let filesToShare = null;
        if (navigator.canShare({ files: fetchedFiles })) {
          filesToShare = fetchedFiles;
        } else if (navigator.canShare({ files: [fetchedFiles[0]] })) {
          filesToShare = [fetchedFiles[0]];
        }

        if (filesToShare) {
          await navigator.share({
            files: filesToShare,
            title: cleanTitle,
            text: fullText,
          });
          return {
            type: 'fb-full',
            mode: 'native',
            fullText,
            images,
            article,
            message: 'Foto enviada e texto completo copiado! Cole na legenda do Facebook.',
          };
        }
      }
    } catch (err) {
      if (err.name === 'AbortError') return null;
      console.warn('Falha no envio de arquivo direto para Facebook, usando fluxo manual:', err);
    } finally {
      if (onFinish) onFinish();
    }
  }

  // Desktop ou navegador sem compartilhamento de arquivo: retorna dados para fluxo manual (imagem + texto completo)
  return {
    type: 'fb-full',
    mode: 'manual',
    fullText,
    images,
    article,
    message: 'Texto completo copiado! Use a imagem e cole o texto no Facebook.',
  };
}

function formatContentForCaption(html) {
  if (!html) return '';
  return html
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/div>/gi, '\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<h[1-6][^>]*>(.*?)<\/h[1-6]>/gi, '\n\n$1\n\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\u00A0/g, ' ')
    .replace(/[\u00AD\u200B-\u200D\uFEFF\u2060]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function getArticleInstagramCaption(article, columnistName = '') {
  if (!article) return '';
  const cleanTitle = cleanPlainText(article.title);
  const cleanSubtitle = cleanPlainText(article.subtitle || '');
  const cleanContent = formatContentForCaption(article.content);
  const bioCallout = 'Veja mais notícias clicando no link da bio.';

  const parts = [cleanTitle];
  if (columnistName) {
    parts.push(`Colunista: ${cleanPlainText(columnistName)}`);
  }
  if (cleanSubtitle) {
    parts.push(cleanSubtitle);
  }
  if (cleanContent) {
    parts.push(cleanContent);
  }
  parts.push(bioCallout);

  let caption = parts.join('\n\n');

  const MAX_INSTA_CHARS = 2180;
  if (caption.length > MAX_INSTA_CHARS) {
    const headerLen = cleanTitle.length + (cleanSubtitle ? cleanSubtitle.length + 2 : 0);
    const footerLen = bioCallout.length + 4;
    const availableForContent = MAX_INSTA_CHARS - headerLen - footerLen;

    if (availableForContent > 80 && cleanContent) {
      let trimmed = cleanContent.slice(0, availableForContent);
      const lastSentenceEnd = Math.max(trimmed.lastIndexOf('.'), trimmed.lastIndexOf('!'), trimmed.lastIndexOf('?'));
      if (lastSentenceEnd > availableForContent * 0.6) {
        trimmed = trimmed.slice(0, lastSentenceEnd + 1);
      } else {
        trimmed = trimmed.trim() + '...';
      }

      const safeParts = [cleanTitle];
      if (cleanSubtitle) safeParts.push(cleanSubtitle);
      safeParts.push(trimmed);
      safeParts.push(bioCallout);
      caption = safeParts.join('\n\n');
    }
  }

  return caption;
}

export async function shareArticleOnInstagram({ article, columnistName = '', mode = 'stories', onStart, onFinish }) {
  if (!article) return null;

  const url = getArticlePublicUrl(article);
  const cleanTitle = cleanPlainText(article.title);
  const images = getArticleImages(article);
  const imageUrl = (images && images.length > 0 ? images[0] : null) || article.image_url;

  const textToCopy = mode === 'stories' ? url : getArticleInstagramCaption(article, columnistName);
  const successToast =
    mode === 'stories'
      ? 'Foto enviada e link copiado! Cole na figurinha de Link (🔗) dos Stories.'
      : 'Foto enviada e texto da notícia copiado! Cole na legenda do Feed.';

  await copyToClipboard(textToCopy);

  if (imageUrl && typeof navigator !== 'undefined' && navigator.share) {
    try {
      if (onStart) onStart();
      const response = await fetch(imageUrl, { mode: 'cors' });
      if (response.ok) {
        const blob = await response.blob();
        const mimeType = blob.type || 'image/jpeg';
        const extension = mimeType.includes('png') ? 'png' : 'jpg';
        const file = new File([blob], `noticia-jc.${extension}`, { type: mimeType });

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: cleanTitle,
            text: textToCopy,
          });
          return { type: mode === 'stories' ? 'stories' : 'insta', message: successToast };
        }
      }
    } catch (err) {
      if (err.name === 'AbortError') return null;
      console.warn('Falha no envio de arquivo direto para Instagram, usando fallback:', err);
    } finally {
      if (onFinish) onFinish();
    }
  }

  if (typeof navigator !== 'undefined' && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) {
    setTimeout(() => {
      window.location.href = 'instagram://app';
    }, 500);
  }

  return { type: mode === 'stories' ? 'stories' : 'insta', message: successToast };
}
