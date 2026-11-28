import PageHeader from "../components/PageHeader";
import ChargingWindowPanel from "../features/energy/ChargingWindowPanel";
import { getGenerationMix } from "../features/energy/energyApi";
import EnergySummary from "../features/energy/EnergySummary";
import GenerationMixPanel from "../features/energy/GenerationMixPanel";
import { useFetch } from "../hooks/useFetch";
import Spinner from "../components/Spinner";

export default function HomePage() {
    const { data, error, isLoading } = useFetch(getGenerationMix);

    return (
        <div className="page">
            <PageHeader title="Energy" subtitle="UK electricity mix for the next three days and the cleanest time to charge." />
            {isLoading && <Spinner label="Loading energy data..." showWakeUpHint />}
            {error && <p role="alert">{error}</p>}
            {data && data.days.length > 0 && (
                <>
                    <div className="kpi-grid">
                        <EnergySummary days={data.days} />
                        <ChargingWindowPanel />
                    </div>
                    <GenerationMixPanel days={data.days} />
                </>
            )}
        </div>
    );
}
