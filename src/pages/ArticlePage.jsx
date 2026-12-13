import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Clock, User, ArrowLeft, ArrowRight, Share2, Check, ChevronLeft, ChevronRight, Loader2, ChevronDown, ThumbsUp, ThumbsDown } from 'lucide-react';
import { useNews } from '../hooks/useNews';
import { useColumnists } from '../hooks/useColumnists';
import { supabase } from '../lib/supabase';
import { getCategoryById } from '../data/categories';
import CategoryBadge from '../components/ui/CategoryBadge';
import NewsCard from '../components/news/NewsCard';
import { recordNewsView } from '../services/analyticsService';
import { getUserReaction, toggleReaction } from '../services/reactionService';
import { getArticleImages } from '../lib/imageUtils';
import {
  FacebookIcon,
  InstagramIcon,
  InstagramDropdownMenu,
  shareArticleOnFacebook,
  shareArticleOnInstagram,
  getArticleInstagramCaption,
  copyToClipboard,
} from '../components/news/ShareSocialHelpers';

function WhatsAppIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.885-9.885 9.885m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

export default function ArticlePage() {
  const { slug } = useParams();
  const { getNewsBySlug, getNewsByCategory, loading: newsLoading } = useNews();
  const { getColumnistById } = useColumnists();
  const contextArticle = getNewsBySlug(slug);

  const [directArticle, setDirectArticle] = useState(null);
  const [isDirectLoading, setIsDirectLoading] = useState(() => !contextArticle);

  const article = contextArticle || directArticle;

  // Informações completas do colunista (com fallback para a tabela de colunistas)
  const colObj = article?.columnist_id && getColumnistById ? getColumnistById(article.columnist_id) : null;
  const columnistName = article?.columnist_name || colObj?.name || '';
  const columnistRole = article?.columnist_role || colObj?.role || 'Colunista';
  const columnistAvatar = article?.columnist_avatar || colObj?.avatar_url || '';
  const columnistBio = article?.columnist_bio || colObj?.bio || '';
  const [copiedType, setCopiedType] = useState('');
  const [toastMessage, setToastMessage] = useState('');
  const [sharingInsta, setSharingInsta] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isGalleryHovered, setIsGalleryHovered] = useState(false);
  const [activeInstaDropdown, setActiveInstaDropdown] = useState(null); // 'top' | 'bottom' | null
  const [userReaction, setUserReaction] = useState(null);
  const [reactionFeedback, setReactionFeedback] = useState(false);
  const topInstaMenuRef = useRef(null);
  const bottomInstaMenuRef = useRef(null);
  const recordedArticleIdRef = useRef(null);

  // Carrega a reação salva do usuário para a matéria
  useEffect(() => {
    if (article?.id) {
      setUserReaction(getUserReaction(article.id));
    }
  }, [article?.id]);

  const handleReaction = async (type) => {
    if (!article?.id) return;
    const res = await toggleReaction(article.id, type);
    setUserReaction(res.reaction);
    if (res.reaction) {
      setReactionFeedback(true);
      setTimeout(() => setReactionFeedback(false), 3000);
    }
  };

  // Fecha o dropdown do Instagram ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        topInstaMenuRef.current &&
        !topInstaMenuRef.current.contains(event.target) &&
        bottomInstaMenuRef.current &&
        !bottomInstaMenuRef.current.contains(event.target)
      ) {
        setActiveInstaDropdown(null);
      }
    };
    document.addEventListener('pointerdown', handleClickOutside);
    return () => document.removeEventListener('pointerdown', handleClickOutside);
  }, []);

  // Busca a notícia diretamente pelo slug caso o usuário abra direto pelo WhatsApp/link
  useEffect(() => {
    if (contextArticle) {
      setIsDirectLoading(false);
      return;
    }

    let isMounted = true;
    setIsDirectLoading(true);

    const fetchDirectArticle = async () => {
      try {
        const { data, error } = await supabase
          .from('news')
          .select('*')
          .eq('slug', slug)
          .maybeSingle();

        if (isMounted) {
          if (!error && data) {
            const images = Array.isArray(data.images) && data.images.length > 0
              ? data.images
              : (data.image_url ? [data.image_url] : []);
            setDirectArticle({ ...data, images });
          }
          setIsDirectLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setIsDirectLoading(false);
        }
      }
    };

    fetchDirectArticle();

    return () => {
      isMounted = false;
    };
  }, [slug, contextArticle]);

  const images = getArticleImages(article);

  useEffect(() => {
    setActiveImageIndex(0);
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant'
    });
  }, [slug]);

  // Autoplay da galeria de fotos na matéria (4.5s)
  useEffect(() => {
    if (!images || images.length <= 1 || isGalleryHovered) return;

    const timer = setInterval(() => {
      setActiveImageIndex(prev => (prev === images.length - 1 ? 0 : prev + 1));
    }, 4500);

    return () => clearInterval(timer);
  }, [images, isGalleryHovered]);

  useEffect(() => {
    if (article?.id && recordedArticleIdRef.current !== article.id) {
      recordedArticleIdRef.current = article.id;
      recordNewsView(article.id);
    }
  }, [article?.id]);

  // SEO & Metadados Dinâmicos (Title, Open Graph, Schema.org NewsArticle)
  useEffect(() => {
    if (!article) return;

    const previousTitle = document.title;
    document.title = `${article.title} | JC Panorama 365`;

    const setMeta = (attribute, name, content) => {
      if (!content) return;
      let el = document.querySelector(`meta[${attribute}="${name}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attribute, name);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    const description = article.subtitle || (article.content ? article.content.replace(/<[^>]*>/g, '').substring(0, 160) : 'Notícias de Jundiaí e Região.');
    const mainImage = images && images.length > 0 ? images[0] : 'https://jcpanorama365.com.br/logo.png';
    const pageUrl = window.location.href;

    setMeta('name', 'description', description);
    setMeta('property', 'og:title', article.title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:image', mainImage);
    setMeta('property', 'og:url', pageUrl);
    setMeta('property', 'og:type', 'article');
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', article.title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', mainImage);

    // Schema.org NewsArticle JSON-LD (Google News & Discover)
    const jsonLdData = {
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      'headline': article.title,
      'description': description,
      'image': [mainImage],
      'datePublished': article.published_at || article.created_at,
      'dateModified': article.updated_at || article.published_at || article.created_at,
      'author': {
        '@type': 'Person',
        'name': article.columnist_name || article.author || 'Redação JC Panorama 365',
      },
      'publisher': {
        '@type': 'NewsMediaOrganization',
        'name': 'JC Panorama 365',
        'url': 'https://jcpanorama365.com.br',
        'logo': {
          '@type': 'ImageObject',
          'url': 'https://jcpanorama365.com.br/logo.png',
        },
      },
      'mainEntityOfPage': {
        '@type': 'WebPage',
        '@id': pageUrl,
      },
    };

    let scriptTag = document.getElementById('news-article-schema');
    if (!scriptTag) {
      scriptTag = document.createElement('script');
      scriptTag.id = 'news-article-schema';
      scriptTag.type = 'application/ld+json';
      document.head.appendChild(scriptTag);
    }
    scriptTag.textContent = JSON.stringify(jsonLdData);

    return () => {
      document.title = previousTitle;
      const el = document.getElementById('news-article-schema');
      if (el) el.remove();
    };
  }, [article, images]);

  // WhatsApp: mantém formato rico (URL no início, título em negrito, colunista se houver, subtítulo e chamada)
  const handleShareWhatsApp = () => {
    if (!article) return;
    const url = window.location.href.split('?')[0];
    const columnistLine = columnistName ? `\n\nColunista: ${columnistName}` : '';
    const subtitleLine = article.subtitle ? `\n\n${article.subtitle}` : '';
    const shareText = `${url} 📰 *${article.title}*${columnistLine}${subtitleLine}\n\nLeia a matéria completa:`;
    const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`;

    // No celular, 'window.open("_blank")' deixa uma aba 'about:blank' aberta quando o app do WhatsApp é acionado.
    // Usar window.location.href no celular aciona o app diretamente e preserva a página da matéria ao retornar.
    const isMobile =
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
      (typeof window !== 'undefined' && 'ontouchstart' in window);

    if (isMobile) {
      window.location.href = waUrl;
    } else {
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(''), 3000);
  };

  // Facebook: Compartilhamento padrão da matéria (link para o portal com título e imagem via Open Graph)
  const handleShareFacebook = () => {
    if (!article) return;
    shareArticleOnFacebook(article);
  };

  const handleCopyCaption = async () => {
    if (!article) return;
    const captionText = getArticleInstagramCaption(article, columnistName);
    const success = await copyToClipboard(captionText);
    if (success) {
      setCopiedType('caption');
      showToast('Notícia e legenda copiadas! Pronto para colar no Instagram.');
      setTimeout(() => setCopiedType(''), 3000);
    } else {
      alert('Não foi possível copiar a legenda.');
    }
  };

  const handleShareInstagram = async (mode = 'stories') => {
    if (!article) return;
    const result = await shareArticleOnInstagram({
      article,
      columnistName,
      mode,
      onStart: () => setSharingInsta(mode),
      onFinish: () => setSharingInsta(false),
    });
    if (result) {
      setCopiedType(result.type);
      showToast(result.message);
      setTimeout(() => setCopiedType(''), 3000);
    }
  };


  if (!article) {
    if (isDirectLoading || newsLoading) {
      return (
        <div className="min-h-[65vh] flex flex-col items-center justify-center px-4 py-24">
          <div className="w-12 h-12 border-4 border-navy-200 border-t-accent-600 rounded-full animate-spin mb-4" />
          <p className="text-navy-700 font-semibold text-sm animate-pulse">
            Carregando notícia...
          </p>
        </div>
      );
    }

    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h1 className="text-3xl font-bold text-navy-900 mb-4">Notícia não encontrada</h1>
        <p className="text-navy-500 mb-6">A notícia que você procura não existe ou foi removida.</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-accent-500 text-white rounded-lg font-semibold hover:bg-accent-600 transition-colors"
        >
          <ArrowLeft size={16} />
          Voltar ao início
        </Link>
      </div>
    );
  }

  const category = getCategoryById(article.category);
  const related = getNewsByCategory(article.category)
    .filter(n => n.id !== article.id)
    .slice(0, 3);

  const formatDateFull = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDateShort = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const date = d.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
    const time = d.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
    return `${date} às ${time}`;
  };

  const linkifyArticleHtml = (html) => {
    if (!html) return '';

    // Garante protocolo, target="_blank" e rel="noopener noreferrer" em links <a> já existentes
    const normalizedAnchors = html.replace(/<a\b([^>]*)>/gi, (full, attrs) => {
      let newAttrs = attrs.replace(/href\s*=\s*(["'])([^"']+)\1/i, (m, q, url) => {
        const trimmed = url.trim();
        const fixedUrl = /^(https?:\/\/|mailto:|tel:|\/|#)/i.test(trimmed)
          ? trimmed
          : `https://${trimmed}`;
        return `href=${q}${fixedUrl}${q}`;
      });
      if (!/\btarget\s*=/i.test(newAttrs)) {
        newAttrs += ' target="_blank"';
      }
      if (!/\brel\s*=/i.test(newAttrs)) {
        newAttrs += ' rel="noopener noreferrer"';
      }
      return `<a${newAttrs}>`;
    });

    // Converte URLs e domínios em texto puro (fora de tags HTML e fora de <a>...</a>) em links clicáveis
    const urlRegex = /(^|[\s(>\[“"'])((?:https?:\/\/|www\.)[^\s<>"')\]]+|(?![0-9]+\.)[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.(?:com\.br|org\.br|gov\.br|edu\.br|net\.br|com|org|net|gov|edu|br|io|me|tv|info|news|app|dev|ly|be)(?:\/[^\s<>"')\]]*)?)/gi;

    return normalizedAnchors
      .split(/(<a\b[^>]*>[\s\S]*?<\/a>|<[^>]+>)/gi)
      .map((part) => {
        if (!part || part.startsWith('<')) return part;
        return part.replace(urlRegex, (match, prefix, rawUrl) => {
          let url = rawUrl;
          let trailing = '';
          while (/[.,;:!?)]$/.test(url)) {
            trailing = url.slice(-1) + trailing;
            url = url.slice(0, -1);
          }
          if (!url) return match;
          const href = /^https?:\/\//i.test(url) ? url : `https://${url}`;
          return `${prefix}<a href="${href}" target="_blank" rel="noopener noreferrer">${url}</a>${trailing}`;
        });
      })
      .join('');
  };

  const cleanArticleContent = (html) => {
    if (!html) return '';
    const cleaned = html
      // Converte qualquer alinhamento justificado para alinhamento à esquerda
      .replace(/ql-align-justify/gi, '')
      .replace(/text-align\s*:\s*justify\s*;?/gi, 'text-align: left;')
      .replace(/align\s*=\s*["']?justify["']?/gi, 'align="left"')
      // Preserva parágrafos vazios ou que só continham espaços/spans como quebras de linha reais
      .replace(/<p([^>]*)>(\s|&nbsp;|<br\s*\/?>|<\/?span[^>]*>)*<\/p>/gi, '<p$1><br></p>')
      // Substitui &nbsp; e \u00A0 (espaços não-quebráveis) por espaços normais no texto
      .replace(/&nbsp;/gi, ' ')
      .replace(/\u00A0/g, ' ')
      // Remove soft hyphens e caracteres invisíveis de quebra
      .replace(/[\u00AD\u200B\u200C\u200D\uFEFF\u2060]/g, '')
      // Corrige palavras divididas com hífen no final de linha (ex: coladas de colunas de PDF)
      .replace(/([a-zA-ZáàâãéèêíïóôõöúçñÁÀÂÃÉÈÊÍÏÓÔÕÖÚÇÑ])-(\s*<br\s*\/?>\s*|\s*<\/p>\s*<p[^>]*>\s*|\s*\n\s*)([a-zA-ZáàâãéèêíïóôõöúçñÁÀÂÃÉÈÊÍÏÓÔÕÖÚÇÑ])/gi, '$1$3');

    return linkifyArticleHtml(cleaned);
  };

  return (
    <article className="pt-2 sm:pt-3">
      <div className="max-w-5xl mx-auto px-3 sm:px-4">
        {/* Botão Voltar para Tela Inicial */}
        <div className="mb-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white hover:bg-navy-50 text-navy-700 hover:text-navy-950 text-xs sm:text-sm font-semibold border border-navy-200/80 shadow-xs transition-all duration-200 hover:shadow-sm active:scale-95 group cursor-pointer"
          >
            <ArrowLeft size={16} className="text-navy-500 group-hover:-translate-x-0.5 transition-transform" />
            <span>Voltar para tela inicial</span>
          </Link>
        </div>

        {/* Article Header Card */}
        <div className="bg-white rounded-2xl shadow-card border border-navy-100/80 p-3.5 sm:p-4 md:p-5 mb-3">
          <div className="flex items-center justify-between gap-3 mb-2">
            <div className="flex items-center gap-1.5 text-xs sm:text-sm">
              <Link
                to="/"
                className="text-navy-400 hover:text-navy-600 transition-colors flex items-center gap-1"
              >
                <ArrowLeft size={13} />
                Início
              </Link>
              <span className="text-navy-300">/</span>
              {category && (
                <Link
                  to={`/categoria/${category.slug}`}
                  className="font-semibold transition-colors"
                  style={{ color: category.color }}
                >
                  {category.name}
                </Link>
              )}
            </div>
            <CategoryBadge categoryId={article.category} size="sm" />
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-[2.15rem] lg:text-[2.35rem] font-bold text-navy-950 mt-0 mb-1.5 font-serif leading-[1.25] [text-wrap:pretty]">
            {article.title}
          </h1>

          {article.subtitle && (
            <p className="text-sm sm:text-base md:text-lg text-navy-600 mb-2.5 leading-relaxed [text-wrap:pretty]">
              {article.subtitle}
            </p>
          )}

          <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-navy-100">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
              {columnistName ? (
                <Link
                  to={`/colunista/${article.columnist_id || encodeURIComponent(columnistName)}`}
                  className="group flex items-center gap-2.5 sm:gap-3 hover:opacity-90 transition-opacity min-w-0"
                >
                  {columnistAvatar ? (
                    <img
                      src={columnistAvatar}
                      alt={columnistName}
                      className="w-10 h-10 sm:w-11 sm:h-11 rounded-full object-cover border-2 border-accent-500 shadow-xs ring-2 ring-accent-100 shrink-0 group-hover:scale-105 transition-transform"
                    />
                  ) : (
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-accent-100 text-accent-700 flex items-center justify-center font-extrabold text-sm sm:text-base shrink-0 border-2 border-accent-300 shadow-xs group-hover:scale-105 transition-transform">
                      {columnistName.charAt(0)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <span className="text-[10px] sm:text-xs font-extrabold uppercase tracking-wider text-accent-600 block leading-none mb-0.5 truncate">
                      {columnistRole}
                    </span>
                    <h2 className="text-sm sm:text-base font-extrabold text-navy-950 leading-tight group-hover:text-accent-600 transition-colors truncate">
                      {columnistName}
                    </h2>
                    <p className="text-[11px] sm:text-xs text-navy-500 flex items-center gap-1 mt-0.5 whitespace-nowrap">
                      <Clock size={11} className="text-navy-400 shrink-0" />
                      <span className="capitalize hidden sm:inline">{formatDateFull(article.published_at)}</span>
                      <span className="sm:hidden">{formatDateShort(article.published_at)}</span>
                    </p>
                  </div>
                </Link>
              ) : (
                <>
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-navy-100 text-navy-700 flex items-center justify-center font-bold text-sm shrink-0">
                    <User size={16} />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-navy-400 block leading-none mb-0.5">
                      Autor
                    </span>
                    <p className="text-sm sm:text-base font-bold text-navy-950 leading-tight truncate">
                      {article.author || 'Redação'}
                    </p>
                    <p className="text-[11px] sm:text-xs text-navy-500 flex items-center gap-1 mt-0.5 whitespace-nowrap">
                      <Clock size={11} className="text-navy-400 shrink-0" />
                      <span className="capitalize hidden sm:inline">{formatDateFull(article.published_at)}</span>
                      <span className="sm:hidden">{formatDateShort(article.published_at)}</span>
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* Botões de Compartilhar */}
            <div className="flex items-center gap-1.5 shrink-0">
              {/* WhatsApp */}
              <button
                type="button"
                onClick={handleShareWhatsApp}
                title="Compartilhar no WhatsApp"
                className="w-8 h-8 sm:w-auto sm:px-3 sm:py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200/80 flex items-center justify-center gap-1.5 text-xs font-bold transition-all cursor-pointer active:scale-95 shadow-xs"
              >
                <WhatsAppIcon className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="hidden sm:inline">WhatsApp</span>
              </button>

              {/* Facebook (Link padrão para o portal) */}
              <button
                type="button"
                onClick={handleShareFacebook}
                title="Compartilhar no Facebook"
                className="w-8 h-8 sm:w-auto sm:px-3 sm:py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200/80 flex items-center justify-center gap-1.5 text-xs font-bold transition-all cursor-pointer active:scale-95 shadow-xs"
              >
                <FacebookIcon className="w-4 h-4 text-[#1877F2] shrink-0" />
                <span className="hidden sm:inline">Facebook</span>
              </button>

              {/* Instagram Dropdown */}
              <div className="relative inline-flex items-center justify-center shrink-0" ref={topInstaMenuRef}>
                <button
                  type="button"
                  onClick={() => setActiveInstaDropdown(prev => prev === 'top' ? null : 'top')}
                  title="Opções de compartilhamento no Instagram"
                  className={`w-8 h-8 sm:w-auto sm:px-3 sm:py-1.5 rounded-xl border flex items-center justify-center gap-1.5 text-xs font-bold transition-all cursor-pointer active:scale-95 shadow-xs leading-none ${
                    activeInstaDropdown === 'top'
                      ? 'bg-gradient-to-r from-purple-100 to-pink-100 text-purple-900 border-purple-300 ring-2 ring-purple-100'
                      : copiedType === 'stories' || copiedType === 'insta' || copiedType === 'caption'
                      ? 'bg-purple-100 text-purple-800 border-purple-300'
                      : 'bg-gradient-to-r from-purple-50 to-pink-50 hover:from-purple-100 hover:to-pink-100 text-purple-700 border-purple-200/80'
                  } ${sharingInsta ? 'opacity-70 pointer-events-none' : ''}`}
                >
                  {sharingInsta ? (
                    <Loader2 size={14} className="animate-spin text-purple-600 shrink-0" />
                  ) : (
                    <InstagramIcon className="w-4 h-4 text-[#E4405F] shrink-0" />
                  )}
                  <span className="hidden sm:inline">
                    {sharingInsta ? 'Enviando...' : 'Instagram'}
                  </span>
                  <ChevronDown
                    size={13}
                    className={`hidden sm:inline text-purple-600 transition-transform duration-200 ${
                      activeInstaDropdown === 'top' ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <InstagramDropdownMenu
                  isOpen={activeInstaDropdown === 'top'}
                  onClose={() => setActiveInstaDropdown(null)}
                  onSelectStories={() => handleShareInstagram('stories')}
                  onSelectFeed={() => handleShareInstagram('feed')}
                  onCopyCaption={handleCopyCaption}
                  sharingInsta={sharingInsta}
                  copiedType={copiedType}
                  align="right"
                  direction="down"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Galeria de Imagens da Notícia (Exibida com suporte a carrossel se houver múltiplas fotos) */}
        {images.length > 0 && (
          <div className="mb-4 sm:mb-6 space-y-3">
            <figure
              className="relative rounded-2xl overflow-hidden shadow-card border border-navy-100/80 bg-slate-900 group"
              onMouseEnter={() => setIsGalleryHovered(true)}
              onMouseLeave={() => setIsGalleryHovered(false)}
            >
              {images.length > 1 ? (
                <div
                  className="flex w-full transition-transform duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] will-change-transform"
                  style={{ transform: `translateX(-${activeImageIndex * 100}%)` }}
                >
                  {images.map((imgSrc, idx) => (
                    <div key={idx} className="w-full shrink-0 flex items-center justify-center bg-slate-950/40">
                      <img
                        src={imgSrc}
                        alt={`${article.title} - Foto ${idx + 1}`}
                        className="w-full h-auto max-h-[620px] object-contain mx-auto block pointer-events-none"
                        loading={idx === 0 ? 'eager' : 'lazy'}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <img
                  src={images[0]}
                  alt={article.title}
                  className="w-full h-auto max-h-[620px] object-contain mx-auto block"
                  loading="eager"
                />
              )}

              {images.length > 1 && (
                <>
                  {/* Seta Esquerda */}
                  <button
                    type="button"
                    onClick={() => setActiveImageIndex(prev => (prev === 0 ? images.length - 1 : prev - 1))}
                    aria-label="Foto anterior"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer shadow-lg select-none"
                  >
                    <ChevronLeft size={22} />
                  </button>

                  {/* Seta Direita */}
                  <button
                    type="button"
                    onClick={() => setActiveImageIndex(prev => (prev === images.length - 1 ? 0 : prev + 1))}
                    aria-label="Próxima foto"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer shadow-lg select-none"
                  >
                    <ChevronRight size={22} />
                  </button>
                </>
              )}
            </figure>

            {/* Miniaturas navegáveis para múltiplas imagens */}
            {images.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative w-16 h-14 sm:w-20 sm:h-16 rounded-lg overflow-hidden shrink-0 transition-all border-2 cursor-pointer ${
                      idx === activeImageIndex
                        ? 'border-accent-500 ring-2 ring-accent-200 opacity-100 scale-102'
                        : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt={`Miniatura ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Article Content (oculto se for apenas chamada sem texto completo) */}
        {article.content && article.content.replace(/<[^>]*>/g, '').replace(/&nbsp;/gi, ' ').trim().length > 0 && (
          <div className="bg-white rounded-2xl shadow-card border border-navy-100/80 p-6 md:p-10 mb-8">
            <div className="article-content ql-snow">
              <div
                className="ql-editor !p-0 !min-h-0 text-navy-800"
                dangerouslySetInnerHTML={{ __html: cleanArticleContent(article.content) }}
              />
            </div>
          </div>
        )}

        {/* Bloco de Avaliação / Reações (Like e Dislike sem contadores públicos) */}
        <div className="bg-white rounded-2xl shadow-card border border-navy-100/80 p-5 sm:p-6 mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <h4 className="text-sm sm:text-base font-bold text-navy-900 flex items-center justify-center sm:justify-start gap-2">
              O que você achou desta matéria?
            </h4>
            <p className="text-xs text-navy-500 mt-0.5">
              {reactionFeedback
                ? '✨ Obrigado pela sua avaliação!'
                : 'Sua opinião ajuda a melhorar a qualidade do nosso jornalismo.'}
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleReaction('like')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shadow-xs cursor-pointer active:scale-95 ${
                userReaction === 'like'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25 ring-2 ring-blue-500/30'
                  : 'bg-navy-50 hover:bg-navy-100 text-navy-700'
              }`}
              title="Gostei desta notícia"
            >
              <ThumbsUp size={16} className={userReaction === 'like' ? 'fill-current' : ''} />
              <span>Gostei</span>
            </button>

            <button
              type="button"
              onClick={() => handleReaction('dislike')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shadow-xs cursor-pointer active:scale-95 ${
                userReaction === 'dislike'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-600/25 ring-2 ring-rose-500/30'
                  : 'bg-navy-50 hover:bg-navy-100 text-navy-700'
              }`}
              title="Não gostei desta notícia"
            >
              <ThumbsDown size={16} className={userReaction === 'dislike' ? 'fill-current' : ''} />
              <span>Não gostei</span>
            </button>
          </div>
        </div>

        {/* Bloco de Compartilhamento ao final da matéria */}
        <div className="bg-white rounded-2xl shadow-card border border-navy-100/80 p-5 sm:p-6 mb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <h4 className="text-sm sm:text-base font-bold text-navy-900 flex items-center justify-center sm:justify-start gap-2">
              <Share2 size={16} className="text-accent-500" />
              Gostou da notícia? Compartilhe:
            </h4>
            <p className="text-xs text-navy-500 mt-0.5">
              Envie para seus amigos ou redes sociais
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-center">
            {/* WhatsApp */}
            <button
              type="button"
              onClick={handleShareWhatsApp}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs sm:text-sm font-bold transition-all shadow-xs hover:shadow-md cursor-pointer active:scale-95"
              title="Compartilhar matéria completa no WhatsApp"
            >
              <WhatsAppIcon className="w-4 h-4 fill-white shrink-0" />
              <span>WhatsApp</span>
            </button>

            {/* Facebook (Link padrão para o portal) */}
            <button
              type="button"
              onClick={handleShareFacebook}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#1877F2] hover:bg-[#166fe5] text-white text-xs sm:text-sm font-bold transition-all shadow-xs hover:shadow-md cursor-pointer active:scale-95"
              title="Compartilhar no Facebook (Leia aqui)"
            >
              <FacebookIcon className="w-4 h-4 fill-white shrink-0" />
              <span>Facebook</span>
            </button>

            {/* Instagram Dropdown */}
            <div className="relative inline-flex items-center justify-center shrink-0" ref={bottomInstaMenuRef}>
              <button
                type="button"
                onClick={() => setActiveInstaDropdown(prev => prev === 'bottom' ? null : 'bottom')}
                className="flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#F77737] hover:opacity-95 text-white text-xs sm:text-sm font-bold transition-all shadow-xs hover:shadow-md cursor-pointer active:scale-95 leading-none"
                title="Opções de compartilhamento no Instagram"
              >
                {sharingInsta ? (
                  <Loader2 size={16} className="animate-spin text-white shrink-0" />
                ) : (
                  <InstagramIcon className="w-4 h-4 fill-white shrink-0" />
                )}
                <span>{sharingInsta ? 'Enviando...' : 'Instagram'}</span>
                <ChevronDown
                  size={14}
                  className={`text-white transition-transform duration-200 ${
                    activeInstaDropdown === 'bottom' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <InstagramDropdownMenu
                isOpen={activeInstaDropdown === 'bottom'}
                onClose={() => setActiveInstaDropdown(null)}
                onSelectStories={() => handleShareInstagram('stories')}
                onSelectFeed={() => handleShareInstagram('feed')}
                onCopyCaption={handleCopyCaption}
                sharingInsta={sharingInsta}
                copiedType={copiedType}
                align="right"
                direction="down"
              />
            </div>
          </div>
        </div>

        {/* Bloco de Autoria / Colunista abaixo do texto */}
        {columnistName ? (
          <div
            className="rounded-2xl shadow-xl p-6 md:p-8 mb-8 border border-navy-700/50 relative overflow-hidden text-white"
            style={{
              backgroundColor: '#0F1A2E',
              background: 'linear-gradient(135deg, #0F1A2E 0%, #102a43 55%, #1a365d 100%)',
            }}
          >
            {/* Glow decorativo de fundo */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-accent-500/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent-400/10 rounded-full blur-2xl pointer-events-none" />

            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 md:gap-6 relative z-10 text-center sm:text-left">
              {columnistAvatar ? (
                <Link
                  to={`/colunista/${article.columnist_id || encodeURIComponent(columnistName)}`}
                  className="relative shrink-0 group"
                >
                  <img
                    src={columnistAvatar}
                    alt={columnistName}
                    className="w-20 h-20 md:w-24 md:h-24 rounded-full object-cover border-3 border-accent-400 shadow-xl ring-4 ring-accent-500/20 group-hover:scale-105 transition-transform"
                  />
                  <span className="absolute bottom-1 right-1 w-4 h-4 bg-emerald-500 border-2 border-[#0F1A2E] rounded-full" />
                </Link>
              ) : (
                <Link
                  to={`/colunista/${article.columnist_id || encodeURIComponent(columnistName)}`}
                  className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-accent-600 flex items-center justify-center text-white text-3xl font-bold border-2 border-white/20 shadow-xl shrink-0 hover:scale-105 transition-transform"
                >
                  {columnistName.charAt(0)}
                </Link>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 mb-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-white bg-accent-500 px-3 py-1 rounded-full shadow-sm">
                    {columnistRole}
                  </span>
                  <span className="text-xs font-semibold text-accent-200 tracking-wide">
                    JC Panorama 365
                  </span>
                </div>
                <h3 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight mb-2 drop-shadow-sm">
                  <Link
                    to={`/colunista/${article.columnist_id || encodeURIComponent(columnistName)}`}
                    className="hover:text-accent-300 transition-colors"
                  >
                    {columnistName}
                  </Link>
                </h3>
                {columnistBio ? (
                  <p className="text-sm md:text-base text-slate-100/90 leading-relaxed max-w-2xl font-normal mb-4">
                    {columnistBio}
                  </p>
                ) : (
                  <p className="text-sm md:text-base text-slate-200/80 leading-relaxed font-normal mb-4">
                    Articulista e colunista exclusivo do JC Panorama 365.
                  </p>
                )}

                <Link
                  to={`/colunista/${article.columnist_id || encodeURIComponent(article.columnist_name)}`}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent-500 hover:bg-accent-600 text-white text-xs font-bold transition-all shadow-md hover:shadow-lg cursor-pointer"
                >
                  <span>Ver todas as matérias de {article.columnist_name}</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-card p-6 md:p-8 mb-8">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-accent-400 to-accent-600 flex items-center justify-center text-white text-xl font-bold shrink-0">
                {article.author ? article.author.charAt(0) : 'J'}
              </div>
              <div>
                <p className="font-bold text-navy-900">{article.author || 'Redação'}</p>
                <p className="text-sm text-navy-500">Jornalista — JC Panorama 365</p>
              </div>
            </div>
          </div>
        )}

        {/* Botão de retorno à tela inicial ao final da leitura */}
        <div className="flex justify-center my-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-white hover:bg-navy-50 text-navy-800 hover:text-navy-950 font-bold text-sm border border-navy-200 shadow-card hover:shadow-card-hover transition-all duration-200 hover:scale-[1.02] active:scale-95 group cursor-pointer"
          >
            <ArrowLeft size={18} className="text-navy-500 group-hover:-translate-x-1 transition-transform" />
            <span>Voltar para tela inicial</span>
          </Link>
        </div>
      </div>

      {/* Related articles */}
      {related.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 pb-12">
          <h2 className="text-2xl font-bold text-navy-900 mb-6 flex items-center gap-3">
            <span
              className="w-1 h-8 rounded-full"
              style={{ backgroundColor: category?.color || '#1E56A0' }}
            />
            Notícias relacionadas
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-5">
            {related.map(item => (
              <NewsCard key={item.id} article={item} />
            ))}
          </div>
        </div>
      )}

      {/* Toast de Feedback de Compartilhamento */}
      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-navy-950/95 text-white px-5 py-3 rounded-2xl shadow-2xl border border-white/10 flex items-center gap-2.5 text-xs sm:text-sm font-medium backdrop-blur-md animate-in fade-in slide-in-from-bottom-4 duration-300 max-w-[90vw]">
          <Check size={16} className="text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </article>
  );
}
