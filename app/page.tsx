
const navItems = [
  {
    src: "/home.png",
    alt: "Ic fluent home",
  },
  {
    src: "/search.png",
    alt: "Ic fluent search",
  },
  {
    src: "/alert.png",
    alt: "Ic fluent alert",
  },
  {
    src: "/settings.png",
    alt: "Ic fluent settings",
  },
];

export default function Home() {
  return (
    <div className="bg-neutral-300 w-full h-full flex">
      <nav className="w-1/10 h-full flex flex-col bg-white">
        {navItems.map((item, index) => (
          <img
            key={index}
            className="ml-10 w-17 h-17 mt-11 aspect-[1] object-cover"
            alt={item.alt}
            src={item.src}
          />
        ))}
        <img
          className="ml-10 w-17 h-17 mt-40 mb-14 aspect-[1] object-cover"
          alt="Sushilike"
          src="icon.png"
        />
      </nav>
    </div>
  );
};