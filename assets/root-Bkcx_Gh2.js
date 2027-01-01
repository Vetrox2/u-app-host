const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/NativeBridge-W-jrso_f.js","assets/jsx-runtime-61MjKQHI.js","assets/auth-BTDpNhC-.js","assets/i18n-kf1x7x1N.js","assets/themeStore-DOWkckmd.js","assets/refresh-cw-DQ5hWAQ1.js","assets/shield-check-BD8bQQx1.js","assets/button-CyooCqru.js","assets/BrandLogo-CHtde25s.js","assets/progress-DtwYL-Qu.js","assets/useBaseUiId-D35nNEqg.js","assets/strict-context-CAVhSUrw.js","assets/animate-4K_Q4ZP2.js","assets/modal-motion-DKgWQFt3.js","assets/dist-Ca8Y3Kzf.js","assets/sharedImagesStore-DZ_6sgEa.js","assets/oauth-BWQmw-4n.js"])))=>i.map(i=>d[i]);
import{A as e,C as t,F as n,I as r,L as i,N as a,P as o,a as s,c,d as l,f as u,k as d,o as f,t as p,z as m}from"./jsx-runtime-61MjKQHI.js";import{r as h,t as g}from"./dist-DjjVAzNk.js";import{K as _,W as v,t as y,u as b}from"./auth-BTDpNhC-.js";import{F as x,N as S,a as C,c as w,g as T,i as E,l as D,n as O,o as k,s as A,t as j}from"./i18n-kf1x7x1N.js";import{a as M,t as N}from"./themeStore-DOWkckmd.js";import{t as P}from"./FullScreenLoader-DANCm-5V.js";var F=m(i(),1),I=`/u-app-host/assets/inter-latin-ext-wght-normal-DO1Apj_S.woff2`,L=`/u-app-host/assets/inter-latin-wght-normal-Dx4kXJAl.woff2`,R=p(),z=`/u-app-host/`.replace(/\/$/,``),B=Object.fromEntries(k.map(e=>[e,D(e)?.language])),V=Object.fromEntries(A.map(e=>[e,Object.fromEntries(T.map(t=>[t,w(e,t)]))])),H=`
              (function() {
                try {
                  var saved = localStorage.getItem('${C.theme}');
                  var theme = saved || '${N}';
                  document.documentElement.setAttribute('data-theme', theme);
                  if (theme === 'light') {
                    document.documentElement.classList.remove('dark');
                  } else {
                    document.documentElement.classList.add('dark');
                  }
                  var savedLang = localStorage.getItem('${C.language}');
                  var base = ${JSON.stringify(z)};
                  var path = location.pathname;
                  if (base && path.indexOf(base) === 0) path = path.slice(base.length);
                  path = path.replace(/\\/+$/, '') || '/';
                  var pageLang = ${JSON.stringify(B)}[path];
                  if (pageLang === 'pl') {
                    var isBot = /bot|crawl|spider|slurp|lighthouse|headless/i.test(navigator.userAgent);
                    var wanted = savedLang || (isBot ? null :
                      (navigator.language.toLowerCase().indexOf('pl') === 0 ? 'pl' : 'en'));
                    var target = wanted && ${JSON.stringify(V)}[path][wanted];
                    if (target && target !== path) {
                      location.replace(base + target + location.search + location.hash);
                      return;
                    }
                  }
                  if (!pageLang && savedLang) {
                    document.documentElement.lang = savedLang;
                  }
                } catch(e) {}
              })();
            `;function U({children:e}){return E(d().pathname),x(),(0,R.jsxs)(`html`,{lang:O(),className:`dark`,"data-theme":N,suppressHydrationWarning:!0,children:[(0,R.jsxs)(`head`,{children:[(0,R.jsx)(`meta`,{charSet:`utf-8`}),(0,R.jsx)(`meta`,{name:`viewport`,content:`width=device-width, initial-scale=1`}),(0,R.jsx)(`script`,{dangerouslySetInnerHTML:{__html:H}}),(0,R.jsx)(f,{}),(0,R.jsx)(s,{})]}),(0,R.jsxs)(`body`,{className:`bg-background text-foreground antialiased selection:bg-primary/20 selection:text-primary`,children:[e,(0,R.jsx)(g,{position:`bottom-right`,offset:{bottom:72,right:24},mobileOffset:{bottom:80},richColors:!0,closeButton:!0}),(0,R.jsx)(u,{}),(0,R.jsx)(l,{})]})]})}var W=b?F.lazy(()=>r(()=>import(`./NativeBridge-W-jrso_f.js`),__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16]))):null,G=`/app`;function K(){let t=e();F.useEffect(()=>{let{data:e}=v.auth.onAuthStateChange(e=>{e===`SIGNED_OUT`&&(y(),S(window.location.pathname).startsWith(G)&&t(`/login`,{replace:!0}))});return()=>e.subscription.unsubscribe()},[t])}var q=[L,I];function J(){return[{rel:`icon`,type:`image/svg+xml`,href:M},...q.map(e=>({rel:`preload`,as:`font`,type:`font/woff2`,href:e,crossOrigin:`anonymous`}))]}function Y(){return[{title:`BetterHey`}]}var X=a(function(){return K(),F.useEffect(j,[]),(0,R.jsxs)(h,{client:_,children:[(0,R.jsx)(c,{}),W&&(0,R.jsx)(F.Suspense,{fallback:null,children:(0,R.jsx)(W,{})})]})}),Z=n(function(){return(0,R.jsx)(P,{})}),Q=o(function({error:e}){let n=`Coś poszło nie tak`,r=`Wystąpił nieoczekiwany błąd w aplikacji.`,i;return t(e)&&(n=e.status===404?`404 - Nie znaleziono`:`Błąd`,r=e.status===404?`Żądana strona nie została znaleziona.`:e.statusText||r),(0,R.jsxs)(`main`,{className:`container mx-auto flex flex-col items-center justify-center p-4 pt-16 text-center`,children:[(0,R.jsx)(`h1`,{className:`mb-2 font-heading text-2xl font-semibold tracking-tight text-destructive`,children:n}),(0,R.jsx)(`p`,{className:`mb-4 text-sm text-muted-foreground`,children:r}),i]})});export{Q as ErrorBoundary,Z as HydrateFallback,U as Layout,X as default,J as links,Y as meta};