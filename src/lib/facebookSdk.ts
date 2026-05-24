declare global {
  interface Window {
    fbAsyncInit?: () => void;
    FB?: {
      init: (options: { appId: string; cookie: boolean; xfbml: boolean; version: string }) => void;
      AppEvents?: {
        logPageView?: () => void;
      };
    };
  }
}

const facebookAppId = import.meta.env.VITE_FACEBOOK_APP_ID;
const facebookVersion = import.meta.env.VITE_FACEBOOK_API_VERSION || 'v18.0';

if (facebookAppId && typeof window !== 'undefined') {
  window.fbAsyncInit = () => {
    window.FB?.init({
      appId: facebookAppId,
      cookie: true,
      xfbml: true,
      version: facebookVersion,
    });

    window.FB?.AppEvents?.logPageView?.();
  };

  if (!document.getElementById('facebook-jssdk')) {
    const firstScript = document.getElementsByTagName('script')[0];
    const sdkScript = document.createElement('script');
    sdkScript.id = 'facebook-jssdk';
    sdkScript.src = 'https://connect.facebook.net/en_US/sdk.js';
    firstScript.parentNode?.insertBefore(sdkScript, firstScript);
  }
}

export {};
