package io.github.maksluczak.backend.charger;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalTime;
import java.util.List;

@Component
public class ChargerDataSeeder implements CommandLineRunner {

    private static final LocalTime OPEN_TIME = LocalTime.of(6, 0);
    private static final LocalTime CLOSE_TIME = LocalTime.of(23, 0);

    private final ChargerRepository chargerRepository;

    public ChargerDataSeeder(ChargerRepository chargerRepository) {
        this.chargerRepository = chargerRepository;
    }

    @Override
    public void run(String... args) {
        if (chargerRepository.count() > 0) {
            return;
        }

        chargerRepository.saveAll(List.of(
                charger("Eco Grid Pulse King's Cross", "London", "Goods Way, N1C 4AB",
                        "Ultra-fast hub next to the station", 51.5355, -0.1246, ChargerPower.KW_350, true),
                charger("Eco Grid Pulse Canary Wharf", "London", "Canada Square, E14 5AB",
                        "Underground car park, level -2", 51.5050, -0.0195, ChargerPower.KW_150, false),
                charger("Eco Grid Pulse Deansgate", "Manchester", "Deansgate, M3 4LQ",
                        "Multi-storey car park, ground floor", 53.4794, -2.2490, ChargerPower.KW_100, true),
                charger("Eco Grid Pulse Etihad Campus", "Manchester", "Ashton New Road, M11 3FF",
                        "Visitor car park", 53.4831, -2.2004, ChargerPower.KW_50, false),
                charger("Eco Grid Pulse Bullring", "Birmingham", "Moor Street Queensway, B5 4BS",
                        "Shopping centre car park, level 3", 52.4775, -1.8936, ChargerPower.KW_150, false),
                charger("Eco Grid Pulse Brindleyplace", "Birmingham", "Brindleyplace, B1 2JB",
                        "Canal side car park", 52.4776, -1.9124, ChargerPower.KW_50, true),
                charger("Eco Grid Pulse Haymarket", "Edinburgh", "Haymarket Terrace, EH12 5EY",
                        "Next to the tram stop", 55.9459, -3.2184, ChargerPower.KW_100, true),
                charger("Eco Grid Pulse Leith", "Edinburgh", "Ocean Drive, EH6 6JJ",
                        "Waterfront car park", 55.9802, -3.1770, ChargerPower.KW_350, false)
        ));
    }

    private Charger charger(String name, String city, String address, String description,
                            double latitude, double longitude, ChargerPower power, boolean openAllDay) {
        return Charger.builder()
                .name(name)
                .city(city)
                .address(address)
                .description(description)
                .latitude(latitude)
                .longitude(longitude)
                .chargerPowerKW(power)
                .openTime(openAllDay ? null : OPEN_TIME)
                .closeTime(openAllDay ? null : CLOSE_TIME)
                .build();
    }
}
