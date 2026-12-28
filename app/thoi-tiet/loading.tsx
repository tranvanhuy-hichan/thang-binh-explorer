import WeatherLoading from "@/modules/tien-ich/components/weather-map/WeatherLoading";

export default function Loading() {
  return (
    <main className="wx" aria-busy="true">
      <WeatherLoading />
    </main>
  );
}
