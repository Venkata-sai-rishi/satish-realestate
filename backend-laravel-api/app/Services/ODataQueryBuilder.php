<?php

namespace App\Services;

class ODataQueryBuilder
{
    /** @var array<string, string|int> */
    private array $params = [];

    public function select(array $fields): self
    {
        if (!empty($fields)) {
            $this->params['$select'] = implode(',', $fields);
        }

        return $this;
    }

    public function expand(array $relations): self
    {
        if (!empty($relations)) {
            $this->params['$expand'] = implode(',', $relations);
        }

        return $this;
    }

    public function filter(string $filter): self
    {
        if ($filter !== '') {
            $this->params['$filter'] = $filter;
        }

        return $this;
    }

    public function orderBy(string $orderBy): self
    {
        if ($orderBy !== '') {
            $this->params['$orderby'] = $orderBy;
        }

        return $this;
    }

    public function top(int $top): self
    {
        $this->params['$top'] = max(1, $top);
        return $this;
    }

    public function skip(int $skip): self
    {
        $this->params['$skip'] = max(0, $skip);
        return $this;
    }

    public function count(bool $count = true): self
    {
        $this->params['$count'] = $count ? 'true' : 'false';
        return $this;
    }

    /**
     * @param array<string, string|int> $params
     */
    public function merge(array $params): self
    {
        $this->params = array_merge($this->params, $params);
        return $this;
    }

    /**
     * @return array<string, string|int>
     */
    public function toArray(): array
    {
        return $this->params;
    }
}
