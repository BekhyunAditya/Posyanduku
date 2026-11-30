import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { router } from '@inertiajs/react';
import PageSkeleton from './PageSkeleton';

// Reusable navigation feedback; page markup and existing form state stay intact.
export default function PageExperience() {
    const [bounds, setBounds] = useState(null);

    useEffect(() => {
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        const visits = new Set();
        const animations = new Set();
        let timer;
        let frame;
        let observer;
        let loadingMain;
        let previousBusy;
        let previousInert;

        const updateBounds = () => {
            if (!loadingMain?.isConnected) return;
            const rect = loadingMain.getBoundingClientRect();
            const style = window.getComputedStyle(loadingMain);
            setBounds({
                top: Math.max(0, rect.top),
                left: rect.left,
                width: rect.width,
                padding: `${style.paddingTop} ${style.paddingRight} ${style.paddingBottom} ${style.paddingLeft}`,
            });
        };

        const restoreMain = () => {
            if (!loadingMain) return;
            delete loadingMain.dataset.pageLoading;
            if (previousBusy === null) loadingMain.removeAttribute('aria-busy');
            else loadingMain.setAttribute('aria-busy', previousBusy);
            loadingMain.inert = previousInert;
            loadingMain = null;
        };

        const hideSkeleton = () => {
            window.clearTimeout(timer);
            restoreMain();
            setBounds(null);
        };

        const stopAnimations = () => {
            observer?.disconnect();
            animations.forEach((animation) => animation.cancel());
            animations.clear();
        };

        const revealPage = () => {
            stopAnimations();
            if (reducedMotion.matches || !('IntersectionObserver' in window)) return;
            const main = document.querySelector('main');
            if (!main) return;

            const candidates = [...main.querySelectorAll(':scope > h1, section, article, aside, :scope > .grid > *, [data-reveal]')];
            // Animate a card once, avoiding stacked transforms on nested cards.
            const targets = candidates.filter((element) => !candidates.some((parent) => parent !== element && parent.contains(element)));
            observer = new IntersectionObserver((entries) => {
                let order = 0;
                entries.forEach(({ target, isIntersecting }) => {
                    if (!isIntersecting) return;
                    observer.unobserve(target);
                    const animation = target.animate(
                        [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)' }],
                        { duration: 360, delay: Math.min(order++ * 45, 135), easing: 'cubic-bezier(0.2, 0.65, 0.3, 1)', fill: 'backwards' },
                    );
                    animations.add(animation);
                    animation.finished.then(() => animations.delete(animation), () => {});
                });
            }, { threshold: 0, rootMargin: '0px 0px -16px 0px' });
            targets.forEach((target) => observer.observe(target));
        };

        const scheduleReveal = () => {
            window.cancelAnimationFrame(frame);
            frame = window.requestAnimationFrame(revealPage);
        };

        const removeStart = router.on('start', ({ detail: { visit } }) => {
            // Do not replace forms during submission, background polling or partial reloads.
            if (visit.method !== 'get' || visit.async || visit.prefetch || visit.only?.length || visit.except?.length) return;
            visits.add(visit);
            window.clearTimeout(timer);
            timer = window.setTimeout(() => {
                const main = document.querySelector('main');
                if (!main || loadingMain) return;
                loadingMain = main;
                previousBusy = main.getAttribute('aria-busy');
                previousInert = main.inert;
                main.dataset.pageLoading = 'true';
                main.setAttribute('aria-busy', 'true');
                main.inert = true;
                updateBounds();
            }, 160);
        });

        const removeFinish = router.on('finish', ({ detail: { visit } }) => {
            if (!visits.delete(visit)) return;
            if (visits.size === 0) hideSkeleton();
        });

        const removeNavigate = router.on('navigate', () => {
            hideSkeleton();
            scheduleReveal();
        });

        const handleMotionChange = () => {
            if (reducedMotion.matches) stopAnimations();
        };

        window.addEventListener('resize', updateBounds);
        window.addEventListener('scroll', updateBounds, { passive: true });
        reducedMotion.addEventListener('change', handleMotionChange);
        scheduleReveal();

        return () => {
            removeStart();
            removeFinish();
            removeNavigate();
            window.clearTimeout(timer);
            window.cancelAnimationFrame(frame);
            stopAnimations();
            restoreMain();
            window.removeEventListener('resize', updateBounds);
            window.removeEventListener('scroll', updateBounds);
            reducedMotion.removeEventListener('change', handleMotionChange);
        };
    }, []);

    return bounds ? createPortal(<PageSkeleton bounds={bounds} />, document.body) : null;
}
