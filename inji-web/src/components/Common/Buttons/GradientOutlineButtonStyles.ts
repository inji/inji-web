export const GradientOutlineButtonStyles = {
    base:
        "group inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold sm:flex-initial sm:px-4 sm:py-2",
    /** Orange→purple gradient outline; fills with gradient on hover. */
    gradient: "border-iw-brand-gradient iw-brand-hover-fill",
    /** Red outline; fills with red on hover. */
    danger:
        "shrink-0 border border-[var(--iw-color-red)] text-[var(--iw-color-red)] transition-colors hover:bg-[#E53945] hover:text-white focus-visible:bg-[#E53945] focus-visible:text-white",
    disabled:
        "cursor-not-allowed border border-[#D1D5DB] bg-[#F3F4F6] text-[#9CA3AF] shadow-none hover:bg-[#F3F4F6] hover:text-[#9CA3AF]",
    gradientLabel: "iw-brand-hover-fill-label bg-iw-brand-horizontal bg-clip-text text-transparent",
    dangerLabel: "",
    disabledLabel: "text-[#9CA3AF]",
    iconDefault: "inline-flex group-hover:hidden group-focus-visible:hidden",
    iconHover: "hidden text-white group-hover:inline-flex group-focus-visible:inline-flex",
    iconDisabled: "inline-flex text-[#9CA3AF]",
    loader: "inline-flex shrink-0 text-[#9CA3AF]",
};
