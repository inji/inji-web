export const BorderedButtonStyles = {
    base:
        "group flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold",
    fullWidth: "w-full",
    /** Primary→secondary gradient outline (matches SolidButton); fills on hover. */
    gradient: "iw-brand-hover-fill",
    disabled:
        "cursor-not-allowed border border-[#D1D5DB] bg-[#F3F4F6] text-[#9CA3AF] shadow-none hover:bg-[#F3F4F6] hover:text-[#9CA3AF]",
    gradientLabel: "iw-brand-hover-fill-label bg-gradient-to-r from-iw-primary to-iw-secondary bg-clip-text text-transparent",
    disabledLabel: "text-[#9CA3AF]",
    iconDefault: "inline-flex group-hover:hidden group-focus-visible:hidden",
    iconHover: "hidden text-white group-hover:inline-flex group-focus-visible:inline-flex",
    iconDisabled: "inline-flex text-[#9CA3AF]",
    loader: "inline-flex shrink-0 text-[#9CA3AF]",
};
