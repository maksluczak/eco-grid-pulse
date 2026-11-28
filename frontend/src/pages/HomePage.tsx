import ChargingWindowPanel from "../features/energy/ChargingWindowPanel";
import GenerationMixPanel from "../features/energy/GenerationMixPanel";

export default function HomePage() {
    return (
        <div className="home-page">
            <GenerationMixPanel />
            <ChargingWindowPanel />
        </div>
    );
}
