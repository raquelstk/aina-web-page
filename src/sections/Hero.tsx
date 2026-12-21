import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useSiteContent } from "../i18n";

gsap.registerPlugin(ScrollTrigger);

const heroBackgroundImage = `${import.meta.env.BASE_URL}bg-img-header.jpeg`;

export function Hero() {
	const { hero: heroConfig } = useSiteContent();
	const sectionRef = useRef<HTMLElement>(null);
	const textRef = useRef<HTMLDivElement>(null);
	const modelRef = useRef<HTMLDivElement>(null);
	const overlayTextRef = useRef<HTMLDivElement>(null);

	const hasHeroContent = Boolean(
		heroConfig.backgroundText ||
		heroConfig.heroImage ||
		heroConfig.navLinks.length > 0,
	);

	useEffect(() => {
		if (!hasHeroContent) return;

		const ctx = gsap.context(() => {
			// Store ScrollTrigger instances for cleanup
			const triggers: ScrollTrigger[] = [];

			// Parallax effect for main text
			const textTrigger = ScrollTrigger.create({
				trigger: sectionRef.current,
				start: "top top",
				end: "bottom top",
				scrub: 1,
				onUpdate: (self) => {
					if (textRef.current) {
						gsap.set(textRef.current, { yPercent: self.progress * 50 });
					}
				},
			});
			triggers.push(textTrigger);

			// Parallax effect for model (slower movement = appears closer)
			const modelTrigger = ScrollTrigger.create({
				trigger: sectionRef.current,
				start: "top top",
				end: "bottom top",
				scrub: 1,
				onUpdate: (self) => {
					if (modelRef.current) {
						gsap.set(modelRef.current, { yPercent: self.progress * 20 });
					}
				},
			});
			triggers.push(modelTrigger);

			// Fade out overlay text faster
			const overlayTrigger = ScrollTrigger.create({
				trigger: sectionRef.current,
				start: "top top",
				end: "30% top",
				scrub: 1,
				onUpdate: (self) => {
					if (overlayTextRef.current) {
						gsap.set(overlayTextRef.current, { opacity: 1 - self.progress });
					}
				},
			});
			triggers.push(overlayTrigger);

			// Cleanup function
			return () => {
				triggers.forEach((trigger) => trigger.kill());
			};
		}, sectionRef);

		return () => ctx.revert();
	}, [hasHeroContent]);

	if (!hasHeroContent) return null;

	if (
		!heroConfig.backgroundText &&
		!heroConfig.heroImage &&
		heroConfig.navLinks.length === 0
	)
		return null;

	return (
		<section
			ref={sectionRef}
			id="hero"
			className="hero-section relative flex min-h-[82svh] w-full items-center justify-center overflow-hidden bg-forest-dark sm:min-h-screen"
		>
			{/* Layer 1: Background image */}
			<div
				className="absolute inset-0 bg-cover bg-center bg-no-repeat"
				style={{ backgroundImage: `url(${heroBackgroundImage})`, opacity: 0.18 }}
			/>

			{/* Layer 2: Brand color veil */}
			<div className="absolute inset-0 bg-gradient-to-b from-forest-dark/88 via-forest-dark/90 to-forest-mid/88" />

			{/* Subtle texture overlay */}
			<div
				className="absolute inset-0 opacity-[0.05]"
				style={{
					backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
				}}
			/>

			{/* Layer 3: Big Text */}
			<div
				ref={textRef}
				className="hero-title-layer absolute inset-x-0 top-[27%] z-10 flex justify-center px-3 will-change-transform md:top-[22%] lg:top-[20%]"
			>
				<h1 className="hero-title whitespace-nowrap text-center font-sans font-extrabold leading-none tracking-normal text-secondary select-none">
					{heroConfig.backgroundText}
				</h1>
			</div>

			{/* Layer 4: Hero Model Image (Cutout) */}
			{heroConfig.heroImage && (
				<div
					ref={modelRef}
					className="absolute inset-0 z-20 flex items-end justify-center will-change-transform"
				>
					<div className="hero-model-wrap relative w-[72vw] max-w-[430px] md:w-[36vw] md:max-w-[520px] lg:w-[28vw]">
						<img
							src={heroConfig.heroImage}
							alt={heroConfig.heroImageAlt}
							className="hero-model-image h-auto w-full object-contain"
							loading="eager"
						/>
					</div>
				</div>
			)}

			{/* Layer 5: Main content */}
			<div
				ref={overlayTextRef}
				className="hero-overlay absolute inset-x-0 top-[18%] z-30 px-5 will-change-transform md:top-[14%] md:px-12"
			>
				<div className="mx-auto flex max-w-5xl flex-col items-center gap-3 text-center text-white md:gap-4">
					{heroConfig.overlayText && (
						<p className="hero-overlay-copy font-sans font-bold tracking-tight text-secondary/96">
							{heroConfig.overlayText}
						</p>
					)}
				</div>
			</div>
		</section>
	);
}
