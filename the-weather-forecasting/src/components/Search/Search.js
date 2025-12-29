import React, { useState } from "react";
import { AsyncPaginate } from "react-select-async-paginate";
import { fetchCities } from "../../api/OpenWeatherService";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Search = ({ onSearchChange }) => {
  const [searchValue, setSearchValue] = useState(null);

  const loadOptions = async (inputValue) => {
    if (!inputValue.trim()) {
      toast.warn("Please enter a city name!", {
        position: "top-center",
        autoClose: 3000,
        theme: "colored",
      });
      return { options: [] };
    }

    try {
      const citiesList = await fetchCities(inputValue);

      if (!citiesList.data.length) {
        toast.error("No cities found!", {
          position: "top-center",
          autoClose: 3000,
          theme: "dark",
        });
      }

      return {
        options: citiesList.data.map((city) => ({
          value: `${city.latitude} ${city.longitude}`,
          label: `${city.name}, ${city.countryCode}`,
        })),
      };
    } catch (error) {
      toast.error("Failed to fetch cities!", {
        position: "top-center",
        autoClose: 3000,
        theme: "dark",
      });
      return { options: [] };
    }
  };

  const onChangeHandler = (enteredData) => {
    if (!enteredData) {
      toast.warn("Please select a city!", {
        position: "top-center",
        autoClose: 3000,
        theme: "colored",
      });
      return;
    }
    setSearchValue(" ");
    setSearchValue(enteredData);
    onSearchChange(enteredData);
    toast.success(`Weather fetched for ${enteredData.label}!`, {
      position: "top-center",
      autoClose: 3000,
      theme: "dark",
    });
  };

  return (
    <>
      <AsyncPaginate
        placeholder="Search for cities"
        debounceTimeout={600}
        value={searchValue}
        onChange={onChangeHandler}
        loadOptions={loadOptions}
      />
    </>
  );
};

export default Search;
